# IP Address Assignment and IP Change Policy

> Apply sensor IP changes safely, reconnect after saving and rebooting, and configure the policy for IP changes through SOPAS ET device search.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/ip-address-assignment/

# IP Address Assignment {#ip-address-assignment}

Compatible with: multiScan100 multiScan200 picoScan100

Changing the IP address through the SOPAS ET device search without login is
restricted by an **IP change policy**. With the default policy, an IP change
without login is only possible within the first **60 seconds** after boot.
After that, a user role with the required rights is needed, or the policy
blocks the change entirely.

## Background {#background}

The picoScan100 stores an IP change policy on the device to control
unauthenticated IP changes; see the
[picoScan100 release notes](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/release-notes/).

## Apply an IP Address Change {#apply-an-ip-address-change}

Save the new static IP configuration permanently and reboot the device before
reconnecting at the new address. Writing a parameter is not the same as
applying it to the active network interface.

On multiScan200, `EtherIPAddress` (REST) or `EIIpAddr` (CoLa) reads back the new
value immediately, but the old address remains active until the parameters
are saved and the device rebooted. A successful readback alone does not
confirm that the new address is reachable.

1. Record the current IP address, subnet mask, and gateway. Choose an unused
   new address and ensure that you can configure the computer's Ethernet
   adapter for the new subnet.
2. Log in with a user level that can change network settings. Set the static
   IP address and any required subnet mask or gateway changes.
3. While connected at the old address, save the parameters permanently with
   **Save permanently**, REST `WriteEeprom`, or CoLa `sMN mEEwriteall`. Check
   that the save succeeded before continuing. Saving persists all pending
   parameter changes, not just the IP settings, so review them first.
4. Restart the device. On multiScan200, REST `RebootDevice` or CoLa
   `sMN mSCreboot` also saves pending changes before restarting. These methods
   save all pending parameter changes, not just the IP settings.
5. If the subnet changed, adjust the computer's Ethernet adapter. Wait for
   start-up to finish, then open a new connection to the new address. An example
   multiScan270 restart made the new address reachable after about 20 seconds;
   this is not a guaranteed start-up time or a client timeout.
6. Open the web interface or reconnect through REST or CoLa at the new
   address. Read the IP configuration and device status to confirm the result.
   Do not rely on an existing browser session or on ping alone.

If a configuration tool closes the connection while applying the change,
reconnect at the new address and confirm that the settings are saved permanently.

## Policy Options {#policy-options}

<p class="table-caption" markdown>**IP change policy:** web UI option, behavior, and CoLa `EtherCoLaScanMode` value.</p>

| Option | Behavior | CoLa value |
| --- | --- | --- |
| Off | The device cannot be found with a broadcast device search, for example in Sentio Creator, and the IP address cannot be changed through it. | `2` |
| Change IP address without logging in | IP change allowed without login. No time window. | `0` |
| Change IP address only when logged in | Device visible in scans. IP change only with login. | `1` |
| Change IP address up to 1 min after start without logging in | IP change allowed without login only in the first 60 s after boot. After that, login is required. Default setting on picoScan100. | `3` |

The default can differ between device families and firmware versions; for
example, device search is enabled by default on multiScan200. Read the active
setting from the device before relying on it.

## Change the Policy (via Web UI) {#change-the-policy-via-web-ui}

1. Power on the device.
2. Open the device IP address in a browser and log in.
3. Go to **Diagnostics > Cybersecurity > Services and protocols**.
4. Select one of the four options.
5. Save and restart.

The policy is also available through `EtherCoLaScanMode` in the CoLa interface.
See Set/Read Device Search Mode for
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/#set-device-search-mode-swn-ethercolascanmode),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/#set-device-search-mode-swn-ethercolascanmode), and
picoScan100 ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-cola-telegrams/#set-device-search-mode-swn-ethercolascanmode), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-cola-telegrams/#set-device-search-mode-swn-ethercolascanmode)),
and the `EtherCoLaScanMode` variable in the REST API references for
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/), and
picoScan100 ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/)).
The IP address itself is set with `EIIpAddr`, for example
Set IP Address for the [picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-cola-telegrams/#set-ip-address-swn-eiipaddr) or [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-cola-telegrams/#set-ip-address-swn-eiipaddr).

For a visual example of changing the address itself rather than the search
policy, watch the [picoScan100 example video in Getting Started](https://sickag.github.io/sick_lidar_developer_guide/getting-started/#change-the-ip-address).

## Troubleshooting {#troubleshooting}

- **New value reads back, but the new address is unreachable:** On
  multiScan200, continue at the old address, save the parameters permanently,
  and restart. Wait for start-up, then reconnect at the new address.
- **Neither address is reachable after restart:** Check the computer's
  adapter address, subnet mask, cable, and address conflicts. Use
  [Device Discovery](https://sickag.github.io/sick_lidar_developer_guide/shared-features/device-discovery/) to locate the device before making
  further changes.
- **60 s window expired:** Reboot the device, or log in with credentials.
- **Device not in search:** The policy **Off** may be active. Connect to the
  known IP address, or find it as described in
  [Device Discovery](https://sickag.github.io/sick_lidar_developer_guide/shared-features/device-discovery/#alternative-when-sick-discovery-is-disabled-arp).

## FAQ {#faq}

- **Can I extend the 60 s window?** No. After 60 s, a login is required.
- **Which user level is required?** No login is required within the 60 s
  window. Outside it, see [User Levels](https://sickag.github.io/sick_lidar_developer_guide/shared-features/user-levels/).
- **Should I downgrade the firmware?** Not recommended. It reduces security.
