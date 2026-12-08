#!/usr/bin/env bash
# Versioned, idempotent project installation hook. Extend this for future dependencies/migrations.
# This runs only from a root-owned Git snapshot fetched by the system updater.
set -euo pipefail
SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
export ARCADE_UPDATE_MODE=1
bash "$SOURCE_DIR/pi/install-controls.sh"
install -m 0755 "$SOURCE_DIR/pi/duck-arcade-control.py" /usr/local/libexec/duck-arcade-control
install -m 0755 "$SOURCE_DIR/pi/recovery-open.sh" /usr/local/libexec/duck-arcade-recovery-open
install -m 0755 "$SOURCE_DIR/pi/recovery-resume.sh" /usr/local/libexec/duck-arcade-recovery-resume
install -m 0755 "$SOURCE_DIR/pi/browser.sh" "$SOURCE_DIR/pi/session.sh" /usr/local/lib/duck-arcade/pi/
install -m 0644 "$SOURCE_DIR/scripts/set-admin-password.cjs" /usr/local/lib/duck-arcade/scripts/
install -m 0644 "$SOURCE_DIR/pi/chromium-policy.json" /etc/chromium/policies/managed/duck-arcade.json
# Installation migrations and new package requirements belong in this hook, not in game folders.
# Never run the fresh-OS installer here: it configures login/boot and prompts for credentials.
