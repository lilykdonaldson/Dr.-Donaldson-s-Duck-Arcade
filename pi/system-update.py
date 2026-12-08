#!/usr/bin/python3
"""Fixed root update job: fetch configured GitHub, snapshot, validate, install, recover."""
try:
    import fcntl
except ImportError:  # Allows pure snapshot/recovery tests on Windows.
    fcntl = None
try:
    import grp
except ImportError:
    grp = None
import datetime
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile
import time
import urllib.request

BASE = pathlib.Path('/opt/duck-arcade')
WORK = pathlib.Path('/var/lib/duck-arcade/system-update')
STATE = pathlib.Path('/var/lib/duck-arcade/update-state')
RUNTIME = pathlib.Path('/usr/local/lib/duck-arcade')
# Installation targets owned by this project, restored together after failures/rollback.
TARGETS = [str(RUNTIME), '/usr/local/libexec/duck-arcade-control',
           '/usr/local/libexec/duck-arcade-recovery-open', '/usr/local/libexec/duck-arcade-recovery-resume',
           '/usr/local/sbin/duck-arcade-map-controls', '/etc/chromium/policies/managed/duck-arcade.json',
           '/etc/udev/rules.d/80-duck-arcade-uinput.rules', '/etc/modules-load.d/duck-arcade-input.conf']
SERVICES = ['duck-arcade-launcher', 'duck-arcade-games', 'duck-arcade-maintenance', 'duck-arcade-input']

def command(*args, timeout=180):
    return subprocess.run(args, check=True, text=True, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT, timeout=timeout,
                          env={**os.environ, 'GIT_TERMINAL_PROMPT': '0'}).stdout.strip()

def write_json(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data), encoding='utf-8')
    os.replace(temp, path)

def report(message, running=True, **extra):
    STATE.mkdir(parents=True, exist_ok=True)
    write_json(STATE / 'status.json', {'message': message, 'running': running,
               'time': datetime.datetime.now(datetime.timezone.utc).isoformat(), **extra})
    os.chown(STATE / 'status.json', 0, grp.getgrnam('duckmaint').gr_gid)
    os.chmod(STATE / 'status.json', 0o640)
    print(message, flush=True)

def extract_snapshot(archive, destination):
    """Reject links, special files and path escapes before extracting any bytes."""
    with tarfile.open(archive) as package:
        members = package.getmembers()
        for member in members:
            path = pathlib.PurePosixPath(member.name)
            if path.is_absolute() or '..' in path.parts or '\\' in member.name or not (member.isfile() or member.isdir()):
                raise ValueError('Release contains an unsafe archive entry.')
        destination.mkdir(parents=True, exist_ok=False)
        for member in members:
            target = destination / member.name
            if member.isdir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with package.extractfile(member) as source, target.open('wb') as output:
                    shutil.copyfileobj(source, output)
                target.chmod(0o644)

def link(target, destination):
    temporary = destination.with_name(destination.name + '.system-tmp')
    temporary.unlink(missing_ok=True)
    temporary.symlink_to(target, target_is_directory=True)
    os.replace(temporary, destination)

def installed():
    try:
        release = (BASE / 'current').resolve(strict=True)
        return release, json.loads((release / '.release.json').read_text())['version']
    except (OSError, ValueError, KeyError):
        return None, None

def extra_targets(release):
    file = release / 'pi/update-targets.json'
    if not file.exists():
        return []
    data = json.loads(file.read_text())
    if data.get('version') != 1 or not isinstance(data.get('paths'), list):
        raise ValueError('Invalid update backup manifest.')
    patterns = [r'/etc/systemd/system/duck-arcade-[A-Za-z0-9_-]+\.service',
                r'/usr/local/(?:libexec|sbin)/duck-arcade-[A-Za-z0-9_-]+(?:\.py|\.sh)?']
    for name in data['paths']:
        if not isinstance(name, str) or not any(re.fullmatch(pattern, name) for pattern in patterns):
            raise ValueError('Unsupported installation backup target.')
    return data['paths']

def snapshot_installation(destination, release, additional=()):
    destination.mkdir(parents=True)
    targets = list(dict.fromkeys(TARGETS + list(additional) + [str(p) for p in pathlib.Path('/etc/systemd/system').glob('duck-arcade-*.service')]))
    entries = []
    for index, name in enumerate(targets):
        target = pathlib.Path(name)
        saved = destination / str(index)
        exists = target.exists()
        entries.append({'target': name, 'saved': str(index), 'exists': exists})
        if exists:
            if target.is_dir():
                shutil.copytree(target, saved, symlinks=True)
            else:
                shutil.copy2(target, saved)
    write_json(destination / 'manifest.json', {'targets': entries, 'release': str(release) if release else None})

def restore_installation(backup):
    manifest = json.loads((backup / 'manifest.json').read_text())
    for entry in manifest['targets']:
        target = pathlib.Path(entry['target'])
        if target.is_dir() and not target.is_symlink():
            shutil.rmtree(target)
        else:
            target.unlink(missing_ok=True)
        if entry['exists']:
            source = backup / entry['saved']
            target.parent.mkdir(parents=True, exist_ok=True)
            if source.is_dir():
                shutil.copytree(source, target, symlinks=True)
            else:
                shutil.copy2(source, target)
    if manifest['release']:
        link(manifest['release'], BASE / 'current')
    command('/usr/bin/systemctl', 'daemon-reload')
    return manifest['release']

def restart_services():
    for service in SERVICES:
        if service.endswith('input') and not pathlib.Path('/etc/duck-arcade/controls.json').exists():
            continue
        command('/usr/bin/systemctl', 'restart', service, timeout=60)
    # Policies and compositor/browser scripts are loaded on session startup.
    # Never interrupt an administrator recovery console.
    if not pathlib.Path('/run/duck-arcade/recovery').exists():
        command('/usr/bin/systemctl', 'try-restart', 'greetd', timeout=60)

def health_check():
    deadline = time.monotonic() + 30
    last_error = None
    while time.monotonic() < deadline:
        try:
            for port, path in [(8080, '/api/config'), (8081, '/arcade-input.js'), (8082, '/')]:
                with urllib.request.urlopen(f'http://127.0.0.1:{port}{path}', timeout=2) as response:
                    if response.status != 200:
                        raise ValueError('Kiosk service did not respond.')
            if pathlib.Path('/etc/duck-arcade/controls.json').exists():
                command('/usr/bin/systemctl', 'is-active', '--quiet', 'duck-arcade-input')
            return
        except (OSError, ValueError, subprocess.SubprocessError) as error:
            last_error = error
            time.sleep(1)
    raise ValueError('Updated services failed their health checks.') from last_error

def validate_snapshot(release):
    # Run downloaded JavaScript validation without root privileges.
    command('/usr/sbin/runuser', '-u', 'duckupdate', '--', '/usr/bin/node', '-e',
            'require(process.argv[1]).validate(process.argv[2]).catch(e=>{console.error(e.message);process.exit(1)})',
            str(release / 'pi/update.cjs'), str(release))
    for folder in ['pi', 'maintenance', 'scripts']:
        for file in (release / folder).glob('*'):
            if file.suffix == '.sh':
                command('/usr/bin/bash', '-n', str(file))
            elif file.suffix in ('.js', '.cjs'):
                command('/usr/bin/node', '--check', str(file))
            elif file.suffix == '.py':
                compile(file.read_text(encoding='utf-8'), str(file), 'exec')
    command('/usr/bin/node', '--check', str(release / 'server.cjs'))
    if not (release / 'pi/apply-update.sh').is_file():
        raise ValueError('This release lacks its installation hook.')
    extra_targets(release)

def fetch_release(config, old_version):
    repository, branch = config.get('repository', ''), config.get('branch', '')
    if not re.fullmatch(r'https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\.git', repository):
        raise ValueError('A public GitHub HTTPS repository is required.')
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._/-]*', branch) or '..' in branch:
        raise ValueError('Invalid configured branch.')
    repo = WORK / 'repo.git'
    if not repo.exists():
        command('/usr/bin/git', 'init', '--bare', str(repo))
    def git(*args):
        return command('/usr/bin/git', '-c', 'core.hooksPath=/dev/null', '-c', 'protocol.file.allow=never',
                       '--git-dir=' + str(repo), *args)
    git('fetch', '--no-tags', repository, branch)
    version = git('rev-parse', 'FETCH_HEAD')
    if not re.fullmatch(r'[a-f0-9]{40,64}', version):
        raise ValueError('Unexpected Git commit ID.')
    if old_version:
        git('merge-base', '--is-ancestor', old_version, version)
    release = BASE / 'releases' / (version + '-system-' + str(time.time_ns()))
    archive = WORK / 'release.tar'
    git('archive', '--format=tar', '-o', str(archive), version)
    try:
        extract_snapshot(archive, release)
    finally:
        archive.unlink(missing_ok=True)
    validate_snapshot(release)
    write_json(release / '.release.json', {'version': version, 'installedAt': time.time(), 'systemUpdate': True})
    return release, version

def run(action):
    if action not in ('update', 'rollback'):
        raise ValueError('Unsupported update action.')
    WORK.mkdir(parents=True, exist_ok=True)
    old, old_version = installed()
    backup = WORK / ('backup-' + str(time.time_ns()))
    previous_record = WORK / 'previous.json'
    changed = False
    try:
        if action == 'rollback':
            report('Restoring previous app and installed components…')
            previous = pathlib.Path(json.loads(previous_record.read_text())['backup'])
            snapshot_installation(backup, old, extra_targets(old) if old else ())
            changed = True
            restore_installation(previous)
            restart_services(); health_check()
            write_json(previous_record, {'backup': str(backup)})
            if old:
                link(old, BASE / 'previous')
            report('Previous app and installed components restored.', False, version=installed()[1], success=True)
            return
        report('Downloading project update from GitHub…')
        config = json.loads(pathlib.Path('/etc/duck-arcade/device.json').read_text())
        release, version = fetch_release(config, old_version)
        report('Validated download. Backing up installed components…', version=version)
        snapshot_installation(backup, old, extra_targets(release))
        report('Installing app, controls, maintenance and kiosk components…', version=version)
        changed = True
        command('/usr/bin/bash', str(release / 'pi/apply-update.sh'), timeout=600)
        if old:
            link(old, BASE / 'previous')
        link(release, BASE / 'current')
        report('Restarting the arcade and checking services…', version=version)
        restart_services(); health_check()
        write_json(previous_record, {'backup': str(backup)})
        report('All project updates installed. The arcade is ready.', False, version=version, success=True)
    except Exception:
        if changed:
            report('Installation failed. Restoring the previous app and components…')
            try:
                restore_installation(backup)
                restart_services(); health_check()
                report('Update failed; previous app and components restored. Retry or use administrator recovery.', False, success=False)
            except Exception:
                report('Update failed and recovery needs attention. Use local administrator recovery.', False, success=False)
                raise
        else:
            report('Update failed before installation. Existing arcade is unchanged. Check connection and retry.', False, success=False)
        raise

def main():
    if os.geteuid() != 0:
        raise ValueError('Run through the installed update service.')
    # Root-owned lock survives replacing the updater file and is shared by rollback.
    WORK.mkdir(parents=True, exist_ok=True)
    with open(WORK / 'update.lock', 'a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Another installation or rollback is already running.')
        run(sys.argv[1] if len(sys.argv) == 2 else 'update')

if __name__ == '__main__':
    main()
