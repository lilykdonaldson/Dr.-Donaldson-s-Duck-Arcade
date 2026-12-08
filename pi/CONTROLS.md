# Named controls and game button maps

The cabinet has two USB encoder boards, toggles **B-toggle** and **R-toggle**, and these 18 buttons:

| Blue controls | Red controls |
| --- | --- |
| B-side | R-side |
| B-front | R-front |
| BT1, BT2, BT3 | RT1, RT2, RT3 |
| BB1, BB2, BB3 | RB1, RB2, RB3 |
| B0 | R0 |

Names use no trailing backslashes. `Bfront` means `B-front`. Each toggle direction has its own name, such as `B-toggle.up` or `R-toggle.left`.

## Install or upgrade an existing Pi

Push these repository changes to GitHub first. Keep internet connected for installation. Open maintenance with the existing keyboard shortcut and password, then **Local administrator recovery**. Log in with your Linux account (previously `pi`), stop any running `evtest` with Ctrl+C, and run:

```sh
cd ~/duck-arcade-setup
git pull --ff-only
sudo bash pi/install-controls.sh
sudo systemctl start duck-arcade-update.service
sudo duck-arcade-map-controls
```

This installs the matching input service, launcher API, maintenance software and validator. The update command installs the web app and game maps. Stop and resolve any error before continuing. A full OS reinstall is unnecessary.

The tool prompts for **all 26 inputs**: eight toggle directions, then 18 buttons. Before each prompt, center both toggles and release all buttons, press Enter on the keyboard, then operate only the named control. It detects which board supplied the input automatically and rejects duplicate assignments. Review and type `y` to save. Ctrl+C cancels without replacing the saved file.

Type `exit` to return to the arcade. Mapping starts automatically after reboot and works offline. Internet is needed only for installation and downloading updates.

## ArrowsAndSpace

The original examples and four imported games select `"buttonMap": "ArrowsAndSpace"` in `games.json`.

| Physical input | Keys sent together |
| --- | --- |
| Either toggle up | Up arrow + W |
| Either toggle down | Down arrow + S |
| Either toggle left | Left arrow + A |
| Either toggle right | Right arrow + D |
| Any of the 18 buttons | Space + a left-mouse click at the center of the game canvas |

Releasing one of several inputs mapped to the same key does not release that key until all those inputs are released. Unused axis noise is ignored. Reserved shortcut combinations override their normal game outputs while active.

## Global shortcuts and keyboard alternatives

In maintenance, either toggle **down** advances focus like Tab, and **up** goes backward like Shift+Tab. Press a cabinet button to activate the focused button. Focus wraps around visible controls and stays within an open confirmation dialog. Keyboard Tab/Shift+Tab still work. Typing Wi-Fi names and passwords requires a keyboard.

| Function | Physical controls | Keyboard alternative |
| --- | --- | --- |
| Return to game list | Hold **B-side + R-side** together for 3 seconds | Hold **Home** for 3 seconds |
| Open locked maintenance | Hold **B-toggle up + B0 + R0** together for 3 seconds | **Ctrl+M**, or the previous **Ctrl+Alt+M** |
| Unlock maintenance | Hold **B-toggle left + R-toggle right** for 3 seconds; then within 10 seconds hold **B-front + R-front** together for 2 seconds | Type the existing maintenance password |

The unlock sequence also opens maintenance directly from a game. Release the front buttons before starting; pre-held fronts cannot authorize. Releasing either front button during the final hold cancels the sequence. After cancellation or timeout, release all involved controls before starting again. The first-stage toggles may be released after their three-second hold. All four arrow keys no longer trigger a return.

Physical authorization uses a root-owned secret outside Git and the web root. The input service creates a single-use, 20-second approval for the maintenance page. Game JavaScript cannot create approvals. The Linux administrator login still requires its separate Linux password. Maintenance retains its inactivity lock and confirmation before power actions.

## Add another game map

Add an entry under `maps` in root `button-maps.json`. Copy `ArrowsAndSpace` as a starting point and change the keys, or define just the controls the game needs. For example:

```json
"TwoPlayerActions": {
  "B-toggle.up": ["UP"],
  "B-toggle.down": ["DOWN"],
  "B-toggle.left": ["LEFT"],
  "B-toggle.right": ["RIGHT"],
  "R-toggle.up": ["W"],
  "R-toggle.down": ["S"],
  "R-toggle.left": ["A"],
  "R-toggle.right": ["D"],
  "BT1": ["SPACE"],
  "RT1": ["X"],
  "BT2": ["Z", "ENTER"],
  "RT2": []
}
```

Set that game's `buttonMap` to `TwoPlayerActions`. Lists send simultaneous keys. Empty lists or omitted controls disable normal game output. Supported keys: A–Z, 0–9, UP/DOWN/LEFT/RIGHT, SPACE, ENTER, ESC, TAB, BACKSPACE and HOME. Administrator modifiers are not assignable. Reserved physical shortcuts work in every map. Games must implement their own actions and second-player support.

Commit/push game and map changes together, then **Pull & install updates**. The launcher selects each game's map and restores `ArrowsAndSpace` in menus. A missing map rejects the update. No physical relearning is needed for new game maps. After the one-time full-updater bootstrap, maintenance installs input and maintenance changes too; see [Full project updates](UPDATES.md). Without an active launcher heartbeat, the input service falls back to `ArrowsAndSpace`.

## Wiring and diagnostics

Physical names and Linux events are saved in `/etc/duck-arcade/controls.json`, outside Git. Re-run `sudo duck-arcade-map-controls` from local recovery after wiring changes. Old direct-key configurations continue working until relearned, but named shortcuts require the new setup. Keep each board in its learned USB port. Event numbers may change safely; changing USB ports requires relearning.

The mapper pauses in local recovery and grabs physical controllers during play to prevent duplicate gamepad input.

```sh
sudo systemctl status duck-arcade-input --no-pager -l
sudo journalctl -u duck-arcade-input -b -n 40 --no-pager
```

Automated tests cover maps, shared keys, shortcut timing/order/cancellation, protected authorization, password fallback and browser gameplay. Actual wiring, Linux uinput permissions, boot, unplug/reconnect and offline operation still need testing on the Pi.

## Multi-button game combinations

Smiley Clicker selects `SkylinAllButtons`: every button retains Space for ordinary clicks, the toggles have no normal game output, and an additional chord sends Up Arrow only while all 16 non-side buttons are held. Up awards 10,000 points in Skylin’s game. Release at least one button and press it again while the others remain held to earn another bonus. B-side and R-side are excluded from the bonus. Holding the 16 bonus buttons does not trigger Home; holding both side buttons for three seconds still returns home.

`button-maps.json` has an optional top-level `chords` object keyed by map name. Each entry is a list of `{ "controls": ["BT1", "RT1"], "keys": ["UP"] }` objects. Every listed physical control must be held; the output releases when any is released. Chord keys are additional to ordinary mappings. Chords operate across both boards and are selected automatically with their game. The physical wiring file does not change.

The gameplay bridge supplies the mouse click alongside Space for mouse-based Game Lab exports. A press generates mouse-down, and release generates mouse-up/click; holding does not repeatedly click. The menu has no game canvas, so a cabinet press still selects once. Centered clicks cover the clicker games; games requiring a movable pointer need a separate control design.

Airplane Rescue uses `LiamTwelveButtons`: all normal inputs are preserved, with an additional 12-button chord (RT1–3, BT1–3, RB1–3, BB1–3) sending L+I+A+M+G. The game’s existing cheat sets its score to 999. Side, front and 0 buttons are excluded; the side-button Home shortcut remains separate.
