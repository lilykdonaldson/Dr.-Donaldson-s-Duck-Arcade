import importlib.util
import io
import json
import pathlib
import tarfile
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('system_update', pathlib.Path(__file__).parents[1] / 'pi/system-update.py')
updater = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updater)

class SystemUpdateTests(unittest.TestCase):
    def archive(self, folder, name='app.js', kind=None):
        archive = folder / 'release.tar'
        with tarfile.open(archive, 'w') as package:
            member = tarfile.TarInfo(name)
            if kind:
                member.type = kind
                member.linkname = '/etc/passwd'
                package.addfile(member)
            else:
                content = b'new app'
                member.size = len(content)
                package.addfile(member, io.BytesIO(content))
        return archive

    def test_snapshot_rejects_escapes_and_links_before_extracting(self):
        with tempfile.TemporaryDirectory() as temp:
            folder = pathlib.Path(temp)
            for name, kind in [('../escape',None),('/absolute',None),('folder\\escape',None),('link',tarfile.SYMTYPE),('hardlink',tarfile.LNKTYPE)]:
                with self.assertRaisesRegex(ValueError,'unsafe'):
                    updater.extract_snapshot(self.archive(folder,name,kind), folder / 'bad')
                self.assertFalse((folder / 'bad').exists())
            updater.extract_snapshot(self.archive(folder),folder / 'good')
            self.assertEqual((folder / 'good/app.js').read_text(),'new app')

    def test_install_hook_failure_restores_previous_components(self):
        with tempfile.TemporaryDirectory() as temp:
            folder = pathlib.Path(temp);release=folder/'release';release.mkdir()
            config=folder/'device.json';config.write_text('{}')
            original_read = pathlib.Path.read_text
            def read(path,*args,**kwargs):
                return '{}' if path.name=='device.json' else original_read(path,*args,**kwargs)
            with patch.object(updater,'WORK',folder/'work'), patch.object(updater,'BASE',folder), \
                 patch.object(updater,'installed',return_value=(folder/'old','a'*40)), \
                 patch.object(updater,'fetch_release',return_value=(release,'b'*40)), \
                 patch.object(updater,'snapshot_installation') as backup, \
                 patch.object(updater,'command',side_effect=RuntimeError('installer failed')), \
                 patch.object(updater,'restore_installation') as restore, \
                 patch.object(updater,'restart_services') as restart, \
                 patch.object(updater,'health_check') as health, \
                 patch.object(updater,'report') as report, patch.object(pathlib.Path,'read_text',read):
                with self.assertRaisesRegex(RuntimeError,'installer failed'):
                    updater.run('update')
                backup.assert_called_once();restore.assert_called_once();restart.assert_called_once();health.assert_called_once()
                self.assertIn('previous app and components restored',report.call_args.args[0])
                self.assertFalse(report.call_args.kwargs['success'])

    def test_success_installs_then_activates_and_checks_services(self):
        with tempfile.TemporaryDirectory() as temp:
            folder=pathlib.Path(temp);release=folder/'new';release.mkdir()
            original_read=pathlib.Path.read_text
            def read(path,*args,**kwargs):
                return '{}' if path.name=='device.json' else original_read(path,*args,**kwargs)
            with patch.object(updater,'WORK',folder/'work'), patch.object(updater,'BASE',folder), \
                 patch.object(updater,'installed',return_value=(folder/'old','a'*40)), \
                 patch.object(updater,'fetch_release',return_value=(release,'b'*40)), \
                 patch.object(updater,'snapshot_installation'), patch.object(updater,'command') as command, \
                 patch.object(updater,'link') as link, patch.object(updater,'restart_services') as restart, \
                 patch.object(updater,'health_check') as health, patch.object(updater,'report') as report, \
                 patch.object(pathlib.Path,'read_text',read):
                updater.run('update')
                command.assert_called_once_with('/usr/bin/bash',str(release/'pi/apply-update.sh'),timeout=600)
                self.assertEqual(link.call_args.args,(release,folder/'current'))
                restart.assert_called_once();health.assert_called_once()
                self.assertTrue(report.call_args.kwargs['success'])
                self.assertTrue((folder/'work/previous.json').exists())

    def test_download_failure_does_not_touch_installed_components(self):
        with tempfile.TemporaryDirectory() as temp:
            folder=pathlib.Path(temp)
            with patch.object(updater,'WORK',folder), patch.object(updater,'installed',return_value=(folder/'old','a'*40)), \
                 patch.object(pathlib.Path,'read_text',return_value='{}'), \
                 patch.object(updater,'fetch_release',side_effect=RuntimeError('offline')), \
                 patch.object(updater,'snapshot_installation') as backup, \
                 patch.object(updater,'command') as command, patch.object(updater,'report') as report:
                with self.assertRaisesRegex(RuntimeError,'offline'):updater.run('update')
                backup.assert_not_called();command.assert_not_called()
                self.assertIn('unchanged',report.call_args.args[0])

    def test_snapshot_and_restore_installed_files_preserve_previous_contents(self):
        with tempfile.TemporaryDirectory() as temp:
            folder=pathlib.Path(temp);runtime=folder/'runtime';runtime.mkdir()
            file=runtime/'server.cjs';file.write_text('old runtime')
            helper=folder/'helper';helper.write_text('old helper')
            missing=folder/'new-file'
            with patch.object(updater,'TARGETS',[str(runtime),str(helper),str(missing)]), patch.object(updater,'command'):
                updater.snapshot_installation(folder/'backup',None)
                file.write_text('new runtime');helper.write_text('new helper');missing.write_text('new installation')
                updater.restore_installation(folder/'backup')
                self.assertEqual(file.read_text(),'old runtime');self.assertEqual(helper.read_text(),'old helper')
                self.assertFalse(missing.exists())

    def test_new_component_backup_manifest_is_limited_to_project_paths(self):
        with tempfile.TemporaryDirectory() as temp:
            release=pathlib.Path(temp);(release/'pi').mkdir();file=release/'pi/update-targets.json'
            file.write_text(json.dumps({'version':1,'paths':['/etc/systemd/system/duck-arcade-extra.service']}))
            self.assertEqual(updater.extra_targets(release),['/etc/systemd/system/duck-arcade-extra.service'])
            file.write_text(json.dumps({'version':1,'paths':['/etc/shadow']}))
            with self.assertRaisesRegex(ValueError,'Unsupported'):updater.extra_targets(release)

if __name__ == '__main__':unittest.main()
