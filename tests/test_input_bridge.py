import importlib.util
import pathlib
import types
import unittest

spec = importlib.util.spec_from_file_location('input_bridge', pathlib.Path(__file__).parents[1] / 'pi' / 'input_bridge.py')
bridge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bridge)

def bindings():
    return [
        {'type': 'axis', 'code': 0, 'direction': -1, 'min': 0, 'max': 255, 'key': 'LEFT'},
        {'type': 'axis', 'code': 0, 'direction': 1, 'min': 0, 'max': 255, 'key': 'RIGHT'},
        {'type': 'axis', 'code': 1, 'direction': -1, 'min': 0, 'max': 255, 'key': 'UP'},
        {'type': 'axis', 'code': 1, 'direction': 1, 'min': 0, 'max': 255, 'key': 'DOWN'},
        {'type': 'button', 'code': 299, 'key': 'SPACE'},
    ]

class ControllerMappingTests(unittest.TestCase):
    def test_liam_cheat_needs_exactly_twelve_top_bottom_buttons(self):
        import json
        data=json.loads((pathlib.Path(__file__).parents[1]/'button-maps.json').read_text())
        profile=data['maps']['LiamTwelveButtons'];chords=data['chords']['LiamTwelveButtons']
        self.assertEqual(profile,bridge.default_profile())
        expected={f'{prefix}{i}' for prefix in ['RT','BT','RB','BB'] for i in [1,2,3]}
        self.assertEqual(set(chords[0]['controls']),expected)
        mappers=[bridge.Mapper([{'type':'button','code':i,'control':name} for i,name in enumerate(names)],profile)
                 for names in [bridge.BUTTONS[:9],bridge.BUTTONS[9:]]]
        for mapper in mappers:
            for i,binding in enumerate(mapper.bindings):
                if binding['control'] in expected:mapper.feed(1,i,1)
        shortcut=bridge.CabinetShortcuts();cheat={bridge.KEYS[key] for key in ['L','I','A','M','G']}
        output=shortcut.keys(mappers,4,chords)
        self.assertTrue(cheat <= output);self.assertIn(57,output);self.assertNotIn(102,output)
        for mapper in mappers:
            for i,binding in enumerate(mapper.bindings):
                if binding['control'] in expected:
                    mapper.feed(1,i,0)
                    self.assertTrue(cheat.isdisjoint(shortcut.keys(mappers,5,chords)))
                    mapper.feed(1,i,1)
        self.assertTrue(cheat.isdisjoint(shortcut.keys(mappers,5,[])))

    def test_skylin_bonus_needs_sixteen_non_side_buttons_without_triggering_home(self):
        import json
        data=json.loads((pathlib.Path(__file__).parents[1]/'button-maps.json').read_text())
        profile=data['maps']['SkylinAllButtons'];chords=data['chords']['SkylinAllButtons']
        self.assertEqual(len(chords[0]['controls']),16)
        blue=bridge.Mapper([{'type':'button','code':i,'control':name} for i,name in enumerate(bridge.BUTTONS[:9])],profile)
        red=bridge.Mapper([{'type':'button','code':i,'control':name} for i,name in enumerate(bridge.BUTTONS[9:])],profile)
        shortcut=bridge.CabinetShortcuts()
        for mapper in [blue,red]:
            for code in range(1,9):mapper.feed(1,code,1)
        for now in [0,4,10]:
            output=shortcut.keys([blue,red],now,chords)
            self.assertIn(103,output)
            self.assertNotIn(102,output,'The bonus must never start the Home hold')
        for mapper in [blue,red]:
            for code in range(1,9):
                mapper.feed(1,code,0)
                self.assertNotIn(103,shortcut.keys([blue,red],10,chords),'Every non-side button must be held')
                mapper.feed(1,code,1)
        self.assertNotIn(103,shortcut.keys([blue,red],10,[]),'Other maps have no bonus')
        blue.feed(1,0,1);red.feed(1,0,1)
        self.assertIn(102,shortcut.keys([blue,red],11,chords),'Side buttons still provide Home when deliberately held')

    def named_mappers(self):
        return [bridge.Mapper([{'type':'button','code':index,'control':name} for index,name in enumerate(names)])
                for names in [['B-side','B-toggle.up','B0','B-toggle.left','B-front'],
                              ['R-side','R0','R-toggle.right','R-front']]]

    def test_side_chord_across_boards_sends_home_and_releases_on_either_side(self):
        blue, red = self.named_mappers()
        shortcuts = bridge.CabinetShortcuts()
        blue.feed(1,0,1)
        self.assertEqual(shortcuts.keys([blue,red],0),{57})
        red.feed(1,0,1)
        self.assertEqual(shortcuts.keys([blue,red],1),{102})
        blue.feed(1,0,0)
        self.assertEqual(shortcuts.keys([blue,red],2),{57})

    def test_maintenance_entry_requires_three_continuous_seconds(self):
        blue, red = self.named_mappers()
        shortcuts = bridge.CabinetShortcuts()
        blue.feed(1,1,1);blue.feed(1,2,1);red.feed(1,1,1)
        self.assertNotIn(68,shortcuts.keys([blue,red],0))
        self.assertNotIn(68,shortcuts.keys([blue,red],2.99))
        red.feed(1,1,0);shortcuts.keys([blue,red],3)
        red.feed(1,1,1);shortcuts.keys([blue,red],4)
        self.assertNotIn(68,shortcuts.keys([blue,red],6.99))
        self.assertIn(68,shortcuts.keys([blue,red],7))

    def test_unlock_sequence_timing_order_cancel_and_timeout(self):
        blue, red = self.named_mappers()
        shortcuts = bridge.CabinetShortcuts()
        blue.feed(1,3,1);red.feed(1,2,1)
        shortcuts.keys([blue,red],0);shortcuts.keys([blue,red],2.99)
        self.assertIsNone(shortcuts.unlock_armed)
        shortcuts.keys([blue,red],3)
        blue.feed(1,4,1);red.feed(1,3,1)
        shortcuts.keys([blue,red],4);shortcuts.keys([blue,red],5.99)
        self.assertFalse(shortcuts.unlock_pending)
        shortcuts.keys([blue,red],6);self.assertTrue(shortcuts.unlock_pending)
        shortcuts.unlock_pending=False;shortcuts.keys([blue,red],10)
        self.assertFalse(shortcuts.unlock_pending,'One grant per sequence')
        shortcuts.reset();shortcuts.keys([blue,red],11);shortcuts.keys([blue,red],20)
        self.assertIsNone(shortcuts.unlock_armed,'Pre-held front buttons cannot authorize')
        blue.feed(1,4,0);red.feed(1,3,0)
        shortcuts.keys([blue,red],21);shortcuts.keys([blue,red],24)
        shortcuts.keys([blue,red],35)
        self.assertIsNone(shortcuts.unlock_armed,'Second stage expires')
        shortcuts.reset();shortcuts.keys([blue,red],40);shortcuts.keys([blue,red],43)
        blue.feed(1,4,1);red.feed(1,3,1);shortcuts.keys([blue,red],44)
        blue.feed(1,4,0);shortcuts.keys([blue,red],45)
        blue.feed(1,4,1);shortcuts.keys([blue,red],48)
        self.assertFalse(shortcuts.unlock_pending,'Interrupted second hold cancels authorization')

    def test_named_toggles_emit_arrows_and_wasd(self):
        profile = bridge.default_profile()
        for toggle in ['B-toggle', 'R-toggle']:
            for direction, arrow, letter in [('up',103,17),('down',108,31),('left',105,30),('right',106,32)]:
                mapper = bridge.Mapper([{'type':'axis','code':0,'min':0,'max':255,'direction':1,'control':f'{toggle}.{direction}'}], profile)
                self.assertEqual(mapper.feed(3,0,255), {arrow,letter})
                self.assertEqual(mapper.feed(3,0,127), set())

    def test_all_eighteen_named_buttons_send_space(self):
        self.assertEqual(len(bridge.BUTTONS),18)
        for name in bridge.BUTTONS:
            mapper = bridge.Mapper([{'type':'button','code':299,'control':name}])
            self.assertEqual(mapper.feed(1,299,1), {57})
            self.assertEqual(mapper.feed(1,299,0), set())

    def test_game_profile_can_change_keys_or_disable_a_control(self):
        mapper = bridge.Mapper([{'type':'button','code':299,'control':'BT1'},
                                {'type':'button','code':298,'control':'BT2'}], {'BT1':['X','Z'],'BT2':[]})
        self.assertEqual(mapper.feed(1,299,1), {45,44})
        self.assertEqual(mapper.feed(1,298,1), {45,44})
        mapper.reset()
        mapper.profile = bridge.default_profile()
        self.assertEqual(mapper.held,set())
        self.assertEqual(mapper.feed(1,298,1),{57})

    def test_profile_change_releases_game_keys_but_preserves_physical_shortcuts(self):
        mapper=bridge.Mapper([{'type':'button','code':299,'control':'B-front'}])
        self.assertEqual(mapper.feed(1,299,1),{57})
        mapper.change_profile({'B-front':['X']})
        self.assertEqual(mapper.held,set())
        self.assertEqual(mapper.controls,{'B-front'})
        self.assertEqual(mapper.feed(1,299,0),set())
        self.assertEqual(mapper.feed(1,299,1),{45})

    def test_photographed_k12_button(self):
        mapper = bridge.Mapper(bindings())
        self.assertEqual(mapper.feed(1, 299, 1), {57})
        self.assertEqual(mapper.feed(1, 299, 1), {57})
        self.assertEqual(mapper.feed(1, 299, 0), set())
        self.assertEqual(mapper.feed(1, 299, 2), set())

    def test_photographed_joystick_and_center(self):
        mapper = bridge.Mapper(bindings())
        for axis, low, high in [(0, 105, 106), (1, 103, 108)]:
            self.assertEqual(mapper.feed(3, axis, 0), {low})
            self.assertEqual(mapper.feed(3, axis, 127), set())
            self.assertEqual(mapper.feed(3, axis, 255), {high})
            self.assertEqual(mapper.feed(3, axis, 127), set())

    def test_z_axis_noise_never_creates_or_releases_keys(self):
        mapper = bridge.Mapper(bindings())
        mapper.feed(1, 299, 1)
        for value in range(256):
            self.assertEqual(mapper.feed(3, 2, value), {57})

    def test_diagonal_movement_and_independent_action(self):
        mapper = bridge.Mapper(bindings())
        mapper.feed(3, 0, 0)
        mapper.feed(3, 1, 0)
        self.assertEqual(mapper.feed(1, 299, 1), {105, 103, 57})
        self.assertEqual(mapper.feed(3, 0, 127), {103, 57})
        self.assertEqual(mapper.feed(1, 299, 0), {103})
        mapper.reset()
        self.assertEqual(mapper.held, set())

    def test_hysteresis_prevents_threshold_chatter(self):
        mapper = bridge.Mapper(bindings())
        self.assertEqual(mapper.feed(3, 0, 180), set())
        self.assertEqual(mapper.feed(3, 0, 200), {106})
        self.assertEqual(mapper.feed(3, 0, 180), {106})
        self.assertEqual(mapper.feed(3, 0, 150), set())

    def test_two_sources_for_same_key_do_not_release_each_other(self):
        mapper = bridge.Mapper([{'type': 'button', 'code': code, 'key': 'SPACE'} for code in [298, 299]])
        mapper.feed(1, 298, 1)
        mapper.feed(1, 299, 1)
        self.assertEqual(mapper.feed(1, 298, 0), {57})
        self.assertEqual(mapper.feed(1, 299, 0), set())

    def test_identity_uses_usb_port_not_changing_event_number(self):
        definition = {'name': 'DragonRise', 'vendor': 123, 'product': 456, 'phys': 'usb-port-1', 'bindings': bindings()}
        device = types.SimpleNamespace(name='DragonRise', info=types.SimpleNamespace(vendor=123, product=456), phys='usb-port-1', path='/dev/input/event99')
        self.assertTrue(bridge.matches(device, definition))
        device.phys = 'usb-port-2'
        self.assertFalse(bridge.matches(device, definition))

    def test_configuration_refuses_privileged_shortcut_keys(self):
        config = {'version': 1, 'devices': [{'name': 'DragonRise', 'bindings': bindings()}]}
        bridge.validate(config)
        config['devices'][0]['bindings'][0]['key'] = 'LEFTCTRL'
        with self.assertRaisesRegex(ValueError, 'Unsupported'):
            bridge.validate(config)

if __name__ == '__main__':
    unittest.main()
