# mDNS

> Open Sentio Direct on a multiScan200 by .local hostname with mDNS: hostname formats, several sensors, resets, troubleshooting, and security.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/mdns/

# mDNS {#mdns}

Compatible with: multiScan200

Multicast DNS (mDNS) is enabled by default on the multiScan200. It resolves
`.local` hostnames on the same local network without a DNS server.

## Open Sentio Direct by Hostname {#open-sentio-direct-by-hostname}

Open the sensor's `.local` address in your browser, for example,
`http://multiScan2xx.local/`. If the sensor uses HTTPS, use `https://` with a
certificate that matches the hostname.

To look up the hostname, open Sentio Direct by [IP address](https://sickag.github.io/sick_lidar_developer_guide/shared-features/device-discovery/)
and go to **Configuration** → **Connection options** → **Find device on network**
(below **Ethernet**).

- Copy a `.local` address under **Editable network addresses** or **Fixed network
  addresses**. If several sensors share the network, use a unique editable name
  or a fixed address that includes the serial number.
- Log in to edit **Hostname** or turn **Find a device by network address (mDNS)**
  back on if it was disabled.

![Find device on network tile showing the mDNS switch, editable hostname, and fixed addresses](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan200/img/sentio-direct-configuration-find-device-on-network.png)
*Find device on network tile on the Connection options page, with the device serial number replaced by a placeholder.*

## Hostname Formats {#hostname-formats}

The sensor answers to one editable and several fixed `.local` names. In the
table, `<type>` is the device type, for example `multiScan2xx`.

<p class="table-caption">mDNS hostnames of the sensor and their use.</p>

| Hostname | Set by | Use |
| --- | --- | --- |
| `<name>.local` | You (editable) | Short, readable name per sensor |
| `<type>-sick.local` | Fixed | Single sensor on the network |
| `<type>-<serial number>-sick.local` | Fixed | Unique name, also with several sensors |
| `<type>-<part number>-<serial number>-sick.local` | Fixed | Unique name that also identifies the variant |

When you edit the hostname, use only letters, digits, and hyphens, with at
most 63 characters. Do not use dots, so the name stays a single label in front
of `.local`.

## Several Sensors on One Network {#several-sensors-on-one-network}

If two sensors use the same name, one of them adds the suffix `-1`, for
example `multiScan2xx-1.local`. Which sensor gets the suffix depends on which
one claims the name first, so it can change after a restart. Give each sensor
a unique editable name, or use the fixed name with the serial number.

## Changes and Resets {#changes-and-resets}

If a new hostname or mDNS setting does not take effect immediately, restart
the sensor. A factory reset restores the default hostname and turns mDNS back
on.

## Troubleshooting {#troubleshooting}

If the hostname does not resolve, check that mDNS is enabled and that your
computer supports mDNS and is on the same local network. If it still does not
resolve, use the sensor's IP address.

If the hostname resolves but the page does not load, check your computer's IP
address. mDNS only finds the sensor's IP address; your computer still needs an
address in the same subnet as the sensor.

mDNS uses multicast on UDP port 5353. Allow this port in the computer's
firewall. mDNS works only within the local network segment and does not pass
through routers or between VLANs.

## Security Recommendation {#security-recommendation}

mDNS is enabled by default to simplify commissioning. After setup, turn it off
or use it only in trusted local networks.
