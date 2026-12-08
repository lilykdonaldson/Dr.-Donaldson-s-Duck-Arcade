import importlib.util
import pathlib
import subprocess
import unittest
from unittest.mock import patch

def load(name, filename):
    spec=importlib.util.spec_from_file_location(name,pathlib.Path(__file__).parents[1]/'pi'/filename)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);return module

policy=load('wifi_policy','wifi-policy.py')
helper=load('wifi_helper','duck-arcade-control.py')

class WifiPolicyTests(unittest.TestCase):
    def setUp(self):
        self.config={'ssid':'Not an iPhone','password':'test-password','uuid':'5736c505-d3ba-4b47-b0e7-0df859ca803e'}

    def test_config_pins_every_wifi_device_and_has_only_fixed_profile(self):
        profile,restriction=policy.documents(self.config)
        self.assertIn('ssid=Not an iPhone',profile)
        self.assertIn('psk=test-password',profile)
        self.assertIn('autoconnect-retries=0',profile)
        self.assertIn('match-device=type:wifi',restriction)
        self.assertIn('allowed-connections=uuid:'+self.config['uuid'],restriction)

    def test_install_drops_guest_wifi_but_preserves_ethernet_and_has_no_secret_arguments(self):
        guest='11111111-1111-1111-1111-111111111111'
        def command(*args):
            if '--active' in args:return guest+':802-11-wireless\n22222222-2222-2222-2222-222222222222:802-3-ethernet'
            return ''
        with patch.object(policy,'write_private') as write,patch.object(policy,'command',side_effect=command) as calls:
            policy.install(self.config)
            self.assertEqual(write.call_count,3)
            self.assertIn(('/usr/bin/nmcli','connection','down','uuid',guest),[call.args for call in calls.call_args_list])
            for call in calls.call_args_list:
                self.assertNotIn(self.config['password'],call.args)
                self.assertNotIn('22222222-2222-2222-2222-222222222222',call.args)

    def test_missing_hotspot_leaves_policy_installed_for_offline_play(self):
        def command(*args):
            if '--wait' in args:raise subprocess.CalledProcessError(10,args)
            return ''
        with patch.object(policy,'write_private') as write,patch.object(policy,'command',side_effect=command),patch('builtins.print'):
            policy.install(self.config)
            self.assertEqual(write.call_count,3)

    def test_maintenance_cannot_connect_to_another_network_or_override_password(self):
        with patch.object(helper,'wifi_policy',return_value=self.config),patch.object(helper,'wireless') as wireless,patch.object(helper,'command') as command:
            with self.assertRaisesRegex(ValueError,'only Not an iPhone'):helper.connect({'ssid':'Guest'})
            command.assert_not_called();wireless.assert_not_called()
            helper.connect({'ssid':'Not an iPhone','password':'ignored-user-password'})
            command.assert_called_once_with('/usr/bin/nmcli','--wait','10','connection','up','uuid',self.config['uuid'])

if __name__=='__main__':unittest.main()
