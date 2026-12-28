# Time & Synchronization on SICK LiDAR Sensors

> Synchronize SICK LiDAR clocks with NTP or IEEE 1588 PTPv2: offline NTP server setup, REST parameters, and PTP grandmaster settings.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/time-synchronization/

# Time & Synchronization {#time-synchronization}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Synchronize sensor clocks with NTP or PTP to align measurements from multiple
sensors and correlate scans with logs and external system events.

## LiDAR Timestamp Time Bases {#lidar-timestamp-time-bases}

LiDAR telegrams use both boot-relative counters and the sensor system clock.
Do not treat every timestamp as synchronized wall-clock time.

<p class="table-caption" markdown>**LiDAR Timestamp Time Bases:** telegram fields and their time bases.</p>

| Telegram field | Time base |
| --- | --- |
| `LMDscandata`: time since start-up, time of transmission, and time of an encoder event when present | 32-bit boot-time counter in microseconds since power-up. It wraps to 0 after about 71 minutes. |
| `LIDinputstate` / `LIDoutputstate`: status-code system counter | 32-bit boot-time counter in microseconds since power-up. It wraps to 0 after about 71 minutes. |
| CoLa `InertialMeasurementUnit`: timestamp | Microseconds. On LRS4000, this is a 32-bit boot-time counter that wraps after about 71 minutes. The field is 64-bit on multiScan100, multiScan200, and picoScan150. Field width alone does not identify the time base. |
| Compact type 6: `frame_time_stamp` and `transmit_timestamp`; Compact type 7: IMU timestamp | On multiScan270, these use sensor system time in microseconds since the Unix epoch. They follow the system clock when it synchronizes with PTP, not a counter since power-up. |
| `DeviceTime`: device time | Sensor system time in milliseconds since January 1, 1970, 00:00 (UTC). When a time server is configured, this is the configured system time. |
| `FieldEvaluationResult`: timestamp | Sensor system time since the Unix epoch (UTC). Units differ by device: the multiScan100 and multiScan200 listings specify microseconds; the LRS4000 and picoScan150 listings specify milliseconds. |
| `perpendicularDistanceResult`: timestamp | Sensor system time in milliseconds since the Unix epoch (UTC), as specified in the multiScan100, LRS4000, and picoScan150 listings. Check the device-specific telegram listing. |

NTP or PTP synchronizes the sensor system clock; it does not change
boot-relative counters. In LID input/output examples, a calendar date and time
refer to the system-time block, not the 32-bit status-code counter. Without
time synchronization, some devices start their system clock at the Unix epoch
on power-up. In `LMDscandata` examples, identify the start-up, transmission,
and (where present) encoder-event values as boot-relative counters, not as
calendar times.

## NTP Time Synchronization {#ntp-time-synchronization}

NTP uses a network time server; the sensor acts as a client. The server port
is fixed at UDP `123` and cannot be changed.

*picoScan100 example: Locate and configure the device-time settings before following the NTP setup below. Menu labels may differ with firmware.*

### Offline NTP Server for picoScan100 {#offline-ntp-server-for-picoscan100}

The following describes configuring an Ubuntu host as a local NTP server and a picoScan100
as its client. This is useful when there is no Internet connection: the
controller and sensor use a shared local time source.

Requirements:

- An Ubuntu host connected to the sensor network. Ubuntu 24.04 no longer ships
  the `ntp` package; use `chrony` or `ntpsec`.
- A picoScan100 with current firmware.
- Access to the sensor web interface.

Both examples serve the host's local clock to the sensor subnet. Replace
`192.168.0.0/24` with your sensor subnet.

=== "chrony"

    ```bash
    sudo apt update
    sudo apt install chrony
    ```

    Add these lines to `/etc/chrony/chrony.conf`:

    ```ini
    # Serve the local system clock when no upstream server is reachable
    local stratum 10
    # Allow queries from the sensor subnet
    allow 192.168.0.0/24
    ```

    ```bash
    sudo systemctl restart chrony
    ```

=== "ntpsec"

    ```bash
    sudo apt update
    sudo apt install ntpsec
    ```

    Add these lines to `/etc/ntpsec/ntp.conf`:

    ```ini
    # Serve the local system clock when no upstream server is reachable
    tos orphan 10
    # Allow queries from the sensor subnet
    restrict 192.168.0.0 mask 255.255.255.0 nomodify notrap
    ```

    ```bash
    sudo systemctl restart ntpsec
    ```

On the picoScan100, open the sensor web interface (for example,
`http://192.168.0.1/`) and navigate to **Configuration → Basic Settings →
Time Synchronization (NTP)**. Choose the time zone and update rate, enter the
Ubuntu server's IP address (for example, `192.168.0.11`), and save. Initial
synchronization depends on the selected update rate; check its status in the
sensor web interface.

![Date and system time configuration tile](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/img/sentio-direct-configuration-date-and-system-time-tile.png)
*Date and system time tile in Sentio Direct.*

### Verify and Troubleshoot NTP {#verify-and-troubleshoot-ntp}

Check the server service and its clock, query it locally, inspect NTP traffic,
and allow UDP port 123 through UFW if that firewall is enabled:

=== "chrony"

    ```bash
    systemctl status chrony
    chronyc tracking
    sudo chronyc clients
    ```

=== "ntpsec"

    ```bash
    systemctl status ntpsec
    ntpq -p
    ```

For both servers, watch the NTP traffic and open UDP port 123 in UFW if needed:

```bash
sudo tcpdump -i any udp port 123 -v
sudo ufw allow 123/udp
```

The sensor cannot act as an NTP server.

On multiScan200, an unreachable NTP server raises the notification
`ntpNotSuccessful`, for example after about 20 seconds. This is an example
delay, not a guaranteed timeout. `DeviceStatus` does not change, so check
`NotificationList` as well as the device status when monitoring synchronization.
A normal device status alone does not confirm that the clock is synchronized.

### Configure NTP Through REST or CoLa {#configure-ntp-through-rest-or-cola}

Through REST, set `TSCRole` to `1` for NTP client mode and `TSCTCSrvAddr` to
the server address. `TSCRole` accepts `0` (no time synchronization), `1` (NTP
client), and `3` (PTP slave); other values are rejected with
`header.status` 9 (Illegal Value). `LSPdatetime` reads the current sensor time
and `LSPsetdatetime` sets it manually only when neither NTP nor PTP is active
(`TSCRole=0`). On multiScan200, calling `LSPsetdatetime` while NTP or PTP is
active returns `ErrorCode` `1` and leaves the time unchanged. This also applies
when the configured time server is unreachable. To set the time manually,
first disable time synchronization.

Ensure that the sensor can reach the selected NTP server through the
configured network and firewall. For device-specific parameters and telegrams,
see the [LRS4000 REST](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-rest-openapi/) /
[CoLa](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-cola-telegrams/),
[multiScan100 REST](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/) /
[CoLa](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/),
[multiScan200 REST](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/) /
[CoLa](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/), and
picoScan100 REST ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/)) /
CoLa ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-cola-telegrams/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-cola-telegrams/)) references.

## PTP Time Synchronization {#ptp-time-synchronization}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

For high-precision synchronization on a local network, use the Precision Time
Protocol (PTP) with the sensor and grandmaster settings below.

![Date and system time settings with PTP selected](https://sickag.github.io/sick_lidar_developer_guide/assets/shared-features/ptp-date-and-system-time.png)
*Date and system time settings with PTP selected.*

### Sensor Settings {#sensor-settings}

The sensor uses the following fixed IEEE 1588 PTPv2 settings, which cannot be
changed:

<p class="table-caption" markdown>**Sensor Settings:** parameter, fixed value, and description.</p>

| Parameter | Value | Description |
| --- | --- | --- |
| PTP profile | IEEE 1588 PTPv2 E2E | End-to-End delay mechanism |
| Grandmaster step mode (multiScan270) | One-step or two-step | The sensor accepts both modes |
| Clock mode | Ordinary clock | Receives time synchronization from a master clock |
| `clockClass` | `255` | Slave-only operation |

### Master Configuration {#master-configuration}

Configure the PTP grandmaster with settings compatible with the sensor:

<p class="table-caption" markdown>**Master Configuration:** parameter, required value, and description.</p>

| Parameter | Required value | Description |
| --- | --- | --- |
| PTP profile | IEEE 1588 PTPv2 E2E | End-to-End delay mechanism |
| Transport protocol | UDPv4 | UDP over IPv4 |
| `logAnnounceInterval` | `1` (2 seconds) | Interval between announce messages |
| `logSyncInterval` | `0` (1 second) | Interval between synchronization messages |
| `announceReceiptTimeout` | `3` | Timeout after three missing announce intervals |
| `logMinDelayReqInterval` | `0` (1 second) | Minimum interval between Delay_Req messages |
| Domain number | `0` | Must match the LiDAR's domain |

Enable PTP in the sensor time-synchronization settings, or set `TSCRole` to `3` through the REST API, then connect it to this compatible PTP grandmaster. All participating devices must use the same domain, and network infrastructure must forward PTP traffic correctly.

On multiScan270, the sensor sets its system clock in one jump when it first
synchronizes. This can cause a jump in measurement timestamps. Once
synchronized, the sensor corrects later offsets gradually by adjusting the
clock rate (slewing). For example, a 5-second change in the grandmaster clock
can take about 80 seconds to correct, at about 64 milliseconds per second.
These are example values, not timing specifications.

If the grandmaster becomes unreachable, the multiScan270 continues to use
its local clock (holdover), which can drift. Disabling PTP also leaves the
system clock running without synchronization. The sensor does not expose
PTP lock state, and `DeviceStatus` does not indicate loss of lock. If your
application depends on aligned timestamps, compare them with an independent
clock synchronized to the same time reference.

With Native ROS 2, PTP can synchronize measurement timestamps across devices.
Not every ROS 2 message carries a measurement timestamp. See
[Published Topics](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#published-topics)
for the available topics and the multiScan200 timestamp exceptions.

*picoScan100 example: Enable PTP on the sensor after configuring a compatible grandmaster as described above. Menu labels may differ with firmware.*
