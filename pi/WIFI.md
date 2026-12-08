# Cabinet Wi-Fi restriction

The only permitted Wi-Fi network is **Not an iPhone**. Its requested fixed credentials are in `pi/wifi-policy.json`. This file intentionally contains the password in the repository; it is not served by the arcade web server.

The controls installer and full-update installation hook apply the policy after downloads finish. `pi/wifi-policy.py` installs a root-only NetworkManager profile with a fixed UUID and a device rule allowing only that UUID on every Wi-Fi adapter. Existing saved networks may remain stored, but cannot be activated while this rule is installed. Existing Wi-Fi connections with other UUIDs are disconnected. Ethernet is unaffected.

The allowed profile reconnects automatically when the hotspot becomes available. If it is absent or disabled, the arcade plays offline rather than joining school/guest networks. Turn on the hotspot before installing an update that needs internet. Normal project updates reapply the same policy without prompting.

Maintenance displays the fixed network name and hides its password input. Scan lists only the permitted network, and Connect uses its installed credentials. The privileged helper rejects attempts to connect to another name, regardless of submitted form data.

Network policy and credentials are cabinet configuration and remain pinned through app/runtime rollback. A Linux administrator can edit or remove the policy through local recovery; students in the locked kiosk cannot do that. To intentionally remove the restriction, an administrator must remove the NetworkManager rule `/etc/NetworkManager/conf.d/90-duck-arcade-wifi.conf` and `/etc/duck-arcade/wifi-policy.json`, reload NetworkManager configuration, and change the repository policy/installer so a later project update does not restore it.

Reference: NetworkManager's [device allowed-connections setting](https://networkmanager.pages.freedesktop.org/NetworkManager/NetworkManager/NetworkManager.conf.html).

Development tests cover the profile/rule contents, refusal of other networks, dropping a guest connection, keeping Ethernet, offline fallback, and the maintenance reconnect UI. Actual NetworkManager activation and reboot behavior must still be checked on the Raspberry Pi.
