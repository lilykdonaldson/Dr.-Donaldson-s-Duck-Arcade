#!/usr/bin/env bash
# One-time bootstrap, also refreshed by the versioned installation hook.
set -euo pipefail
[[ "$(id -u)" == 0 ]] || { echo 'Run with sudo bash pi/install-updater.sh' >&2; exit 1; }
SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
install -d -m 0755 /usr/local/lib/duck-arcade/pi
install -m 0644 "$SOURCE_DIR/pi/system-update.py" /usr/local/lib/duck-arcade/pi/system-update.py
install -d -m 0755 /var/lib/duck-arcade/system-update /opt/duck-arcade/releases
# Repository validation runs as duckupdate; it must not be able to replace the root snapshot.
chown root:root /var/lib/duck-arcade/system-update /opt/duck-arcade /opt/duck-arcade/releases
chmod 0755 /var/lib/duck-arcade/system-update /opt/duck-arcade /opt/duck-arcade/releases
for action in update rollback; do
  cat > "/etc/systemd/system/duck-arcade-$action.service" <<EOF
[Unit]
Description=Duck Arcade complete system $action
After=network.target
[Service]
Type=oneshot
User=root
UMask=0022
ExecStart=/usr/bin/python3 /usr/local/lib/duck-arcade/pi/system-update.py $action
TimeoutStartSec=900
ProtectHome=yes
PrivateTmp=yes
EOF
done
systemctl daemon-reload
echo 'Full project updates are installed. Use Pull & install updates in maintenance.'
