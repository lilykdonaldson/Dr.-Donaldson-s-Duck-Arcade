# Full project updates from maintenance

## One-time upgrade for an existing cabinet

The previously installed updater can replace only web files. It cannot give itself permission to install system components. Push this repository revision to GitHub, then open local administrator recovery once and run:

```sh
cd ~/duck-arcade-setup
git pull --ff-only
sudo bash pi/install-controls.sh
exit
```

Run each command separately; stop if one fails. Keep internet connected until installation completes. This preserves saved wiring, passwords and Wi-Fi. Do not rerun button learning unless wiring actually changed.

After that, open maintenance and choose **Pull & install updates** to install this release's web app and games too. Future project updates use that same button without a keyboard or terminal. Push changes from the development computer, choose the button, and wait. Progress updates automatically. Restarting services returns the display to the arcade; if maintenance stays open or reloads, unlock it again to continue. Keyboard password login and physical authorization both remain available.

**Restore previous version** restores the last backed-up app and installed components together, after the first successful full update. If downloading or validation fails, installation does not start. If installation or service health checks fail, the updater attempts to restore the backup automatically. Local/SD-card administrator recovery remains available if that fails or power is interrupted.

## Contract for future project changes

- Web app, games, assets and `button-maps.json` ship together as one Git release.
- `pi/apply-update.sh` is the versioned, idempotent installation hook. Add any new runtime file installation, package dependencies or service/config migrations here (or to its invoked installers). Merely changing the fresh-OS installer does not apply a migration to existing cabinets.
- `pi/install-controls.sh` installs the controls, maintenance and updater components and runs without remapping or asking for passwords. In update mode it leaves final service restarts to the updater.
- The full updater fetches the configured public GitHub HTTPS repository and branch into its own root-owned Git storage. It accepts forward history only. Repository installation code intentionally runs with administrator privileges; keep installation code in the Pi hook, separate from student game folders. It does not discover or execute game-folder scripts, npm install hooks, or the fresh-OS installer.
- Downloaded release validation runs as `duckupdate`, not root. Archive links, special files and paths escaping the release are rejected. The runtime snapshot and Git storage cannot be changed by that account.
- All installed files under `/usr/local/lib/duck-arcade` and the known helper/policy/input/unit files are backed up. For a new project-owned systemd unit or helper outside that tree, declare its absolute path in `pi/update-targets.json` before installing it. The manifest accepts only `duck-arcade-*` project units/helpers. New broader installation targets require extending the updater's backup contract too.
- Preserve `/etc/duck-arcade/admin.json`, `hardware-secret`, `device.json`, and `controls.json`. The explicitly requested [Wi-Fi policy](WIFI.md) pins the cabinet to Not an iPhone; this cabinet setting persists through rollback. Never call the fresh installer from the update hook.
- The installer can add required packages; rollback restores project files and release links, not an entire OS/package database. OS release upgrades and unusual hardware/partition changes still need a separate maintenance procedure.
- Test failure/recovery behavior as well as a successful update. Linux package installation, systemd restarts, boot and physical input must be verified on a Pi; the development tests mock those device operations.

The fixed root `duck-arcade-update` and `duck-arcade-rollback` units share a process-held file lock. Progress and backups live under `/var/lib/duck-arcade`; the root-owned system snapshot/backup tree is `system-update`, while the redacted progress file remains `update-state/status.json`. Installation refreshes the updater itself for later releases. Backups/releases are retained without automatic pruning.
