#!/usr/bin/python3
"""Translate configured USB controller events into a virtual keyboard on the Pi."""
import argparse
import json
import os
import select
import signal
import time

CONFIG = '/etc/duck-arcade/controls.json'
RECOVERY = '/run/duck-arcade/recovery'
BUTTONS = ['B-side','B-front','BT1','BT2','BT3','BB1','BB2','BB3','B0',
           'R-side','R-front','RT1','RT2','RT3','RB1','RB2','RB3','R0']
CONTROLS = [f'{toggle}.{direction}' for toggle in ['B-toggle','R-toggle']
            for direction in ['up','down','left','right']] + BUTTONS

def default_profile():
    result = {button: ['SPACE'] for button in BUTTONS}
    for toggle in ['B-toggle', 'R-toggle']:
        for direction, arrow, letter in [('up','UP','W'),('down','DOWN','S'),('left','LEFT','A'),('right','RIGHT','D')]:
            result[f'{toggle}.{direction}'] = [arrow, letter]
    return result

def read_profile():
    import urllib.request
    with urllib.request.urlopen('http://127.0.0.1:8080/api/input-profile', timeout=0.4) as response:
        data = json.load(response)
    profile = data['bindings']
    if not isinstance(profile, dict) or any(name not in CONTROLS or not isinstance(outputs, list) or
            any(key not in KEYS for key in outputs) for name, outputs in profile.items()):
        raise ValueError('Invalid button map from launcher')
    chords = data.get('chords', [])
    if not isinstance(chords, list) or any(not isinstance(chord, dict) or
            not isinstance(chord.get('controls'), list) or len(chord['controls']) < 2 or
            any(name not in CONTROLS for name in chord['controls']) or
            not isinstance(chord.get('keys'), list) or not chord['keys'] or
            any(key not in KEYS for key in chord['keys']) for chord in chords):
        raise ValueError('Invalid button chords from launcher')
    return profile, chords

# Linux input ABI: only ordinary game keys are exposed, never admin modifiers.
KEYS = dict(zip('1234567890', range(2, 12)))
KEYS.update(dict(zip('QWERTYUIOP', range(16, 26))))
KEYS.update(dict(zip('ASDFGHJKL', range(30, 39))))
KEYS.update(dict(zip('ZXCVBNM', range(44, 51))))
KEYS.update(SPACE=57, ENTER=28, ESC=1, TAB=15, BACKSPACE=14,
            UP=103, DOWN=108, LEFT=105, RIGHT=106, HOME=102)

def validate(config):
    if config.get('version') not in (1, 2) or not config.get('devices'):
        raise ValueError('Configure at least one controller first.')
    for device in config['devices']:
        if not isinstance(device.get('name'), str) or not device['name']:
            raise ValueError('Controller name is required.')
        for binding in device.get('bindings', []):
            if config['version'] == 2 and binding.get('control') not in CONTROLS:
                raise ValueError('Unknown physical control name.')
            if config['version'] == 1 and binding.get('key') not in KEYS:
                raise ValueError('Unsupported game key. Modifiers and power keys are not allowed.')
            if not isinstance(binding.get('code'), int) or binding['code'] < 0:
                raise ValueError('Invalid input code.')
            if binding.get('type') == 'axis':
                if binding.get('direction') not in (-1, 1) or binding.get('max', 0) <= binding.get('min', 0):
                    raise ValueError('Invalid axis calibration.')
            elif binding.get('type') != 'button':
                raise ValueError('Unknown input type.')
    return config

def axis_position(value, binding):
    low, high = binding['min'], binding['max']
    return (value - (low + high) / 2) / ((high - low) / 2)

class Mapper:
    def __init__(self, bindings, profile=None):
        self.bindings = bindings
        self.profile = profile if profile is not None else default_profile()
        self.active = set()
        self.suppressed = set()

    def change_profile(self, profile):
        self.profile = profile
        # Keep physical holds for global shortcuts, but require release before new game actions.
        self.suppressed = self.active.copy()

    @property
    def held(self):
        return self.held_except(set())

    @property
    def controls(self):
        return {self.bindings[i]['control'] for i in self.active if 'control' in self.bindings[i]}

    def held_except(self, blocked):
        return {KEYS[key] for i in self.active - self.suppressed if self.bindings[i].get('control') not in blocked for key in
                (self.profile.get(self.bindings[i]['control'], []) if 'control' in self.bindings[i]
                 else [self.bindings[i]['key']])}

    def reset(self):
        self.active.clear()
        self.suppressed.clear()

    def feed(self, event_type, code, value):
        for i, binding in enumerate(self.bindings):
            if code != binding['code']:
                continue
            if event_type == 1 and binding['type'] == 'button':
                if value not in (0, 1):
                    continue
                pressed = value == 1
            elif event_type == 3 and binding['type'] == 'axis':
                position = axis_position(value, binding) * binding['direction']
                # A wide dead zone ignores analog noise; hysteresis avoids chatter.
                pressed = position > (0.3 if i in self.active else 0.5)
            else:
                continue
            if pressed:
                self.active.add(i)
            else:
                self.active.discard(i)
                self.suppressed.discard(i)
        return self.held

def matches(device, config):
    return (device.name == config['name'] and
            device.info.vendor == config['vendor'] and
            device.info.product == config['product'] and
            (not config.get('phys') or device.phys == config['phys']))

class CabinetShortcuts:
    """Reserved physical combinations apply independently of every game map."""
    def __init__(self):
        self.maintenance_start = None
        self.unlock_start = None
        self.unlock_armed = None
        self.front_start = None
        self.unlock_latched = False
        self.unlock_pending = False

    def reset(self):
        self.__init__()

    def keys(self, mappers, now, chords=()):
        controls = set().union(*(mapper.controls for mapper in mappers))
        returning = {'B-side', 'R-side'} <= controls
        maintenance = {'B-toggle.up', 'B0', 'R0'} <= controls
        blocked, extra = set(), set()
        for chord in chords:
            if set(chord['controls']) <= controls:
                extra.update(KEYS[key] for key in chord['keys'])
        unlock_toggles = {'B-toggle.left', 'R-toggle.right'} <= controls
        fronts = {'B-front', 'R-front'} <= controls
        any_front = bool({'B-front', 'R-front'} & controls)
        if not unlock_toggles and not any_front:
            self.unlock_latched = False
        if not self.unlock_latched:
            if self.unlock_armed is None:
                if unlock_toggles and not any_front:
                    if self.unlock_start is None:
                        self.unlock_start = now
                    if now - self.unlock_start >= 3:
                        self.unlock_armed = now
                else:
                    self.unlock_start = None
            else:
                blocked.update(['B-front', 'R-front'])
                if now - self.unlock_armed > 10:
                    self.unlock_armed = self.unlock_start = self.front_start = None
                    self.unlock_latched = True
                elif fronts:
                    if self.front_start is None:
                        self.front_start = now
                    if now - self.front_start >= 2:
                        self.unlock_pending = True
                        self.unlock_latched = True
                        self.unlock_armed = self.unlock_start = self.front_start = None
                elif self.front_start is not None:
                    self.unlock_armed = self.unlock_start = self.front_start = None
                    self.unlock_latched = True

        if maintenance:
            blocked.update(['B-toggle.up', 'B0', 'R0'])
            if self.maintenance_start is None:
                self.maintenance_start = now
            if now - self.maintenance_start >= 3:
                extra.add(68)  # Reserved F10 signal, never assignable in game maps.
        else:
            self.maintenance_start = None
        if returning and not maintenance:
            blocked.update(['B-side', 'R-side'])
            extra.add(KEYS['HOME'])  # Browser measures this three-second hold.
        return extra | set().union(*(mapper.held_except(blocked) for mapper in mappers))

def grant_maintenance():
    import urllib.request
    try:
        with open('/etc/duck-arcade/hardware-secret') as file:
            secret = file.read().strip()
        request = urllib.request.Request('http://127.0.0.1:8082/api/hardware-grant', data=b'{}',
                                        headers={'X-Arcade-Hardware': secret}, method='POST')
        with urllib.request.urlopen(request, timeout=0.5) as response:
            return response.status == 200
    except OSError:
        print('Physical unlock failed; check maintenance service. Keyboard password remains available.', flush=True)
        return False

def run(config):
    import evdev
    e = evdev.ecodes
    running = True
    def stop(*_):
        nonlocal running
        running = False
    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    connected = {}
    sent = set()
    paused = False
    shortcuts = CabinetShortcuts()
    profile_chords = []
    def output(keyboard):
        nonlocal sent
        if paused:
            shortcuts.reset()
        desired = set() if paused else shortcuts.keys([state['mapper'] for state in connected.values()], time.monotonic(), profile_chords)
        if shortcuts.unlock_pending:
            shortcuts.unlock_pending = False
            if grant_maintenance():
                desired.add(68)
        for key in sorted(sent - desired):
            keyboard.write(e.EV_KEY, key, 0)
        # Deliver arrows before their WASD companions so maintenance can consume paired letters.
        for key in sorted(desired - sent, key=lambda key: (key not in (103,108,105,106), key)):
            keyboard.write(e.EV_KEY, key, 1)
        if sent != desired:
            keyboard.syn()
        sent = desired
    with evdev.UInput({e.EV_KEY: sorted(set(KEYS.values()) | {68}), e.EV_REP: []},
                      name='Duck Arcade Keyboard', phys='duck-arcade/keyboard') as keyboard:
        try:
            print('Controller bridge ready; ignoring unconfigured axes and buttons.', flush=True)
            last_scan = 0
            last_profile = 0
            profile = default_profile()
            while running:
                if time.monotonic() - last_profile > 0.25:
                    last_profile = time.monotonic()
                    try:
                        latest, latest_chords = read_profile()
                    except (OSError, ValueError, KeyError):
                        latest, latest_chords = default_profile(), []
                    if latest != profile or latest_chords != profile_chords:
                        profile = latest
                        profile_chords = latest_chords
                        for state in connected.values():
                            state['mapper'].change_profile(profile)
                        output(keyboard)
                recovery = os.path.exists(RECOVERY)
                if recovery != paused:
                    paused = recovery
                    for state in connected.values():
                        state['mapper'].reset()
                        try:
                            state['device'].ungrab() if paused else state['device'].grab()
                        except OSError:
                            pass
                    output(keyboard)
                if time.monotonic() - last_scan > 1:
                    last_scan = time.monotonic()
                    paths = set(evdev.list_devices())
                    for index, state in list(connected.items()):
                        if state['device'].path not in paths:
                            state['device'].close()
                            del connected[index]
                            output(keyboard)
                    for index, definition in enumerate(config['devices']):
                        if index in connected:
                            continue
                        for path in sorted(paths):
                            device = None
                            try:
                                device = evdev.InputDevice(path)
                                if not matches(device, definition):
                                    device.close()
                                    continue
                                if not paused:
                                    device.grab()
                                connected[index] = {'device': device, 'mapper': Mapper(definition['bindings'], profile)}
                                print('Connected: ' + device.name, flush=True)
                                break
                            except OSError:
                                if device is not None:
                                    device.close()
                if not connected:
                    time.sleep(0.2)
                    continue
                devices = [state['device'] for state in connected.values()]
                ready, _, _ = select.select(devices, [], [], 0.2)
                for device in ready:
                    entry = next((i for i, state in connected.items() if state['device'] is device), None)
                    if entry is None:
                        continue
                    state = connected[entry]
                    try:
                        for event in device.read():
                            if paused:
                                continue
                            if event.type == e.EV_SYN and event.code == e.SYN_DROPPED:
                                state['mapper'].reset()
                            else:
                                state['mapper'].feed(event.type, event.code, event.value)
                        output(keyboard)
                    except OSError:
                        device.close()
                        del connected[entry]
                        output(keyboard)
                output(keyboard)  # Advance hold timers even without new input events.
        finally:
            paused = True
            output(keyboard)
            for state in connected.values():
                state['device'].close()

def capture_named(devices):
    """Learn whichever board is operated; no event-number or board-number guesses."""
    import evdev
    import contextlib
    e = evdev.ecodes
    with contextlib.ExitStack() as stack:
        for device in devices:
            device.grab()
            stack.callback(device.ungrab)
            try:
                while list(device.read()):
                    pass
            except BlockingIOError:
                pass
        for device in devices:
            if device.active_keys():
                raise ValueError('Release all buttons before learning a control.')
        print('Operate ONLY that control now. Ctrl+C cancels without saving.', flush=True)
        while True:
            ready, _, _ = select.select(devices, [], [])
            for device in ready:
                for event in device.read():
                    if event.type == e.EV_KEY and event.code >= 256 and event.value == 1:
                        return device, {'type': 'button', 'code': event.code}
                    if event.type == e.EV_ABS and event.code in (0, 1, 16, 17):
                        info = device.absinfo(event.code)
                        if info.max <= info.min:
                            continue
                        source = {'type': 'axis', 'code': event.code, 'min': info.min, 'max': info.max}
                        position = axis_position(event.value, source)
                        if abs(position) > 0.5:
                            source['direction'] = -1 if position < 0 else 1
                            return device, source

def configure(path):
    import evdev
    import grp
    if os.geteuid() != 0:
        raise ValueError('Run configuration using sudo.')
    # Teach names, never game keys. Existing file is replaced only after confirmation.
    config = {'version': 2, 'devices': []}
    devices = []
    try:
        for path_name in sorted(evdev.list_devices()):
            device = evdev.InputDevice(path_name)
            caps = device.capabilities(absinfo=False)
            if any(code >= 288 for code in caps.get(evdev.ecodes.EV_KEY, [])) and device.name != 'Duck Arcade Keyboard':
                devices.append(device)
            else:
                device.close()
        if not devices:
            raise ValueError('No USB game controller detected. Check its USB connection.')
        print('Named cabinet setup: two toggles and 18 buttons, across either USB board.')
        print('Each toggle has four directions. No key choices are needed here.')
        print('Center both toggles and release all buttons before every prompt.')
        for control in CONTROLS:
            while True:
                input(f'\nReady to learn {control}? Center/release everything, then press Enter.')
                device, source = capture_named(devices)
                if control not in BUTTONS and source['type'] != 'axis':
                    print('Expected a joystick direction. Try again.'); continue
                if control in BUTTONS and source['type'] != 'button':
                    print('Expected a push button. Try again.'); continue
                definition = next((item for item in config['devices'] if matches(device, item)), None)
                if definition is None:
                    definition = {'name': device.name, 'vendor': device.info.vendor, 'product': device.info.product,
                                  'phys': device.phys, 'bindings': []}
                    config['devices'].append(definition)
                duplicate = next((old for old in definition['bindings'] if old['type'] == source['type'] and
                                  old['code'] == source['code'] and old.get('direction') == source.get('direction')), None)
                if duplicate:
                    print(f"That input already belongs to {duplicate['control']}. Try the correct control.")
                    continue
                definition['bindings'].append({**source, 'control': control})
                print(f'Recorded {control} on {device.phys}: {source}')
                break
        validate(config)
        print('\nLearned all 26 inputs (eight toggle directions and 18 buttons):')
        for device in config['devices']:
            print(device['phys'] + ': ' + ', '.join(binding['control'] for binding in device['bindings']))
        if input('Replace the saved wiring configuration? [y/N]: ').strip().lower() != 'y':
            print('Not saved. Existing configuration is unchanged.'); return
        os.makedirs(os.path.dirname(path), exist_ok=True)
        temp = path + '.tmp'
        with open(temp, 'w') as file:
            json.dump(config, file, indent=2)
        os.chown(temp, 0, grp.getgrnam('duckinput').gr_gid)
        os.chmod(temp, 0o640)
        os.replace(temp, path)
        print('Saved physical names. Games now select their own button maps.')
    finally:
        for device in devices:
            device.close()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--configure', action='store_true')
    parser.add_argument('--config', default=CONFIG)
    args = parser.parse_args()
    try:
        if args.configure:
            configure(args.config)
        else:
            with open(args.config) as file:
                run(validate(json.load(file)))
    except KeyboardInterrupt:
        print('\nCancelled; existing mapping file is unchanged.')
    except (OSError, ValueError) as error:
        print(str(error), file=__import__('sys').stderr)
        raise SystemExit(1)
