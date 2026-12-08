#!/usr/bin/python3
"""Install the cabinet's single permitted NetworkManager Wi-Fi profile."""
import json
import os
import pathlib
import subprocess

def documents(policy):
    ssid, password, uuid = policy['ssid'], policy['password'], policy['uuid']
    if ssid != 'Not an iPhone' or not isinstance(password, str) or not 8 <= len(password) <= 63:
        raise ValueError('Invalid cabinet Wi-Fi policy.')
    import uuid as uuids
    uuids.UUID(uuid)
    if any(char in ssid + password for char in '\n\r\x00'):
        raise ValueError('Invalid Wi-Fi profile text.')
    profile = f'''[connection]
id={ssid}
uuid={uuid}
type=wifi
autoconnect=true
autoconnect-priority=999
autoconnect-retries=0

[wifi]
mode=infrastructure
ssid={ssid}

[wifi-security]
key-mgmt=wpa-psk
psk={password}

[ipv4]
method=auto

[ipv6]
method=auto
'''
    restriction = f'''# All Wi-Fi adapters may activate only the cabinet's pinned profile.
[device-duck-arcade-wifi]
match-device=type:wifi
allowed-connections=uuid:{uuid}
'''
    return profile, restriction

def write_private(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + '.duck-tmp')
    fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as file:
        file.write(content)
    temporary.chmod(0o600)
    os.replace(temporary, path)

def command(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=25).stdout.strip()

def install(policy):
    profile, restriction = documents(policy)
    write_private(pathlib.Path('/etc/NetworkManager/system-connections/duck-arcade-hotspot.nmconnection'), profile)
    write_private(pathlib.Path('/etc/NetworkManager/conf.d/90-duck-arcade-wifi.conf'), restriction)
    write_private(pathlib.Path('/etc/duck-arcade/wifi-policy.json'), json.dumps(policy))
    command('/usr/bin/nmcli', 'connection', 'reload')
    command('/usr/bin/nmcli', 'general', 'reload')
    # Explicitly drop existing Wi-Fi sessions using an older/different profile UUID.
    active = command('/usr/bin/nmcli', '-t', '-f', 'UUID,TYPE', 'connection', 'show', '--active')
    for line in active.splitlines():
        connection, kind = line.rsplit(':', 1)
        if kind in ('802-11-wireless', 'wifi') and connection != policy['uuid']:
            command('/usr/bin/nmcli', 'connection', 'down', 'uuid', connection)
    try:
        command('/usr/bin/nmcli', '--wait', '15', 'connection', 'up', 'uuid', policy['uuid'])
    except subprocess.SubprocessError:
        # Hotspot can be absent: offline play is valid; no other Wi-Fi is permitted.
        print('Only Not an iPhone is permitted. Hotspot unavailable; the arcade can run offline.')

if __name__ == '__main__':
    if os.geteuid() != 0:
        raise SystemExit('Run the Wi-Fi policy installer as root.')
    install(json.loads(pathlib.Path(__file__).with_name('wifi-policy.json').read_text()))
