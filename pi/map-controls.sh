#!/usr/bin/env bash
set -euo pipefail
[[ "$(id -u)" == 0 ]] || { echo 'Run: sudo duck-arcade-map-controls' >&2; exit 1; }
# Pause the mapper so physical events reach the learning tool, and recover on cancel.
systemctl stop duck-arcade-input.service
trap 'systemctl start duck-arcade-input.service' EXIT
/usr/bin/python3 /usr/local/lib/duck-arcade/pi/input_bridge.py --configure
