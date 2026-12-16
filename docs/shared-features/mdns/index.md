# mDNS

> Open Sentio Direct on a multiScan200 using its editable or fixed .local hostname and multicast DNS (mDNS).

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

If the hostname does not resolve, check that mDNS is enabled and that your
computer supports mDNS and is on the same local network. If it still does not
resolve, use the sensor's IP address.
