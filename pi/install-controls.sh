#!/usr/bin/env bash
# Can also be run on an already installed cabinet, without reinstalling the kiosk.
set -euo pipefail
[[ "$(id -u)" == 0 ]] || { echo 'Run with sudo bash pi/install-controls.sh' >&2; exit 1; }
[[ "$(uname -s)" == Linux && -d /etc/duck-arcade ]] || { echo 'Install the Pi kiosk first.' >&2; exit 1; }
SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
if ! dpkg-query -W -f='${Status}' python3-evdev 2>/dev/null | grep -q 'install ok installed'; then
  apt-get update
  apt-get install -y python3-evdev
fi
id duckinput >/dev/null 2>&1 || useradd --system --user-group --no-create-home --shell /usr/sbin/nologin duckinput
usermod -aG input duckinput
install -d -m 0755 /usr/local/lib/duck-arcade/pi /etc/udev/rules.d /etc/modules-load.d
install -m 0644 "$SOURCE_DIR/pi/input_bridge.py" /usr/local/lib/duck-arcade/pi/input_bridge.py
# Install the matching trusted API and validator on existing cabinets too.
install -m 0644 "$SOURCE_DIR/control-maps.cjs" "$SOURCE_DIR/server.cjs" /usr/local/lib/duck-arcade/
install -m 0644 "$SOURCE_DIR/pi/update.cjs" /usr/local/lib/duck-arcade/pi/update.cjs
install -m 0755 "$SOURCE_DIR/pi/duck-arcade-control.py" /usr/local/libexec/duck-arcade-control
install -m 0644 "$SOURCE_DIR/maintenance/"* /usr/local/lib/duck-arcade/maintenance/
usermod -aG duckinput duckmaint
if [[ ! -e /etc/duck-arcade/hardware-secret ]]; then
  (umask 077; python3 -c 'import secrets; print(secrets.token_hex(32))' > /etc/duck-arcade/hardware-secret)
fi
chown root:duckinput /etc/duck-arcade/hardware-secret
chmod 0640 /etc/duck-arcade/hardware-secret
if [[ "${ARCADE_UPDATE_MODE:-0}" != 1 ]]; then
  systemctl try-restart duck-arcade-launcher.service duck-arcade-games.service
  systemctl try-restart duck-arcade-maintenance.service
fi
cat > /etc/udev/rules.d/80-duck-arcade-uinput.rules <<'EOF'
SUBSYSTEM=="misc", KERNEL=="uinput", GROUP="duckinput", MODE="0660", OPTIONS+="static_node=uinput"
EOF
printf 'uinput\n' > /etc/modules-load.d/duck-arcade-input.conf
modprobe uinput
udevadm control --reload-rules
udevadm trigger --subsystem-match=misc --sysname-match=uinput
udevadm settle
cat > /etc/systemd/system/duck-arcade-input.service <<'EOF'
[Unit]
Description=Duck Arcade USB controller keyboard mapping
After=systemd-udevd.service
ConditionPathExists=/etc/duck-arcade/controls.json
[Service]
User=duckinput
Group=duckinput
SupplementaryGroups=input
ExecStart=/usr/bin/python3 -u /usr/local/lib/duck-arcade/pi/input_bridge.py
Restart=on-failure
RestartSec=2
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
CapabilityBoundingSet=
[Install]
WantedBy=multi-user.target
EOF
install -m 0755 "$SOURCE_DIR/pi/map-controls.sh" /usr/local/sbin/duck-arcade-map-controls
systemctl daemon-reload
systemctl enable duck-arcade-input.service
bash "$SOURCE_DIR/pi/install-updater.sh"
# All downloads above finish before changing the active Wi-Fi connection.
python3 "$SOURCE_DIR/pi/wifi-policy.py"
if [[ "${ARCADE_UPDATE_MODE:-0}" != 1 && -f /etc/duck-arcade/controls.json ]]; then
  systemctl restart duck-arcade-input.service
fi
echo 'Input support installed. Run: sudo duck-arcade-map-controls'
