# SICK Compact Format: Parse LiDAR Scan, IMU, Encoder Data

> Parse the SICK Compact binary format over UDP or TCP: frame layout, scan telegrams, IMU and encoder data, multiScan200 formats, and Wireshark decoding.

Source: https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/

# Compact Format {#compact-format}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

The Compact format is SICK's binary format for measurement data. It uses the least bandwidth of all formats and can be parsed very efficiently, for example by copying the bytes into a C struct with `memcpy`. The fields are not self-describing: your parser must know the layout, which SICK publishes as [Kaitai Struct](https://kaitai.io/) definitions.

The authoritative definitions are in the [`formats` folder on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/tree/public/formats). Paste a captured telegram into the browser-based [Kaitai Web IDE](https://ide.kaitai.io/) to inspect it field by field, or [generate a parser](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/kaitai-struct-parsers/) for your application.

To receive Compact data without writing your own parser, use the C++ [sick_perception_sdk](https://sickag.github.io/sick_lidar_developer_guide/recording/sick-perception-sdk/). It receives the scan, IMU, and encoder data and provides the scans as point clouds.

## Frames and Segments {#frames-and-segments}

The multiScan100 and picoScan100 send each scan segment in a UDP datagram.
The LRS4000 and multiScan200 carry it as a framed telegram in the TCP stream.
Every segment can be processed on its own, which keeps latency low. To work
with a full scan (frame), collect all segments with the same `frame_number`.

The Compact format is organized as one frame definition that dispatches to the
individual telegram types. Types 3, 4, 6, and 7 also share the standard header:

```mermaid
---
config:
    flowchart:
        nodeSpacing: 8
        rankSpacing: 30
        padding: 4
---
flowchart LR
    CF["Compact<br/>frame"]
    T1["Type 1: Scan data"]
    T2["Type 2: IMU"]
    T3["Type 3: Ambient light"]
    T4["Type 4: Encoder"]
    T6["Type 6: Scan data (multiScan200)"]
    T7["Type 7: IMU"]
    CH["Standard<br/>header"]

    CF --> T1
    CF --> T2
    CF --> T3
    CF --> T4
    CF --> T6
    CF --> T7

    T3 --> CH
    T4 --> CH
    T6 --> CH
    T7 --> CH
```

*Compact parser structure: the frame definition selects the telegram-specific parser. Types 3, 4, 6, and 7 reuse the standard header definition.*

## Transport {#transport}

The multiScan100 and picoScan100 send Compact data over UDP; the LRS4000 and
multiScan200 send it over TCP. For a comparison of UDP unicast, UDP multicast,
and TCP, see [UDP Unicast / Multicast](https://sickag.github.io/sick_lidar_developer_guide/shared-features/udp-unicast-multicast/).

=== "LRS4000"

    Select Compact with the `ScanDataFormat` REST parameter or in the data-output
    settings. Connect a TCP client to port `2115`. [LMDscandata](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/lmdscandata-format/)
    is available as an alternative TCP format.

=== "multiScan100"

    Select **Compact** or MSGPACK in the data-output settings and set the
    destination IP address and port. UDP multicast supports Compact only. The
    REST API exposes the same Ethernet destination settings.

=== "multiScan200"

    Select **TCP Compact** as data output mode (`sWN dataOutputMode 1`); see the
    [multiScan200 CoLa Telegram Listing](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/#set-data-output-mode-swn-dataoutputmode).
    The sensor uses a separate TCP port per content:

    <p class="table-caption" markdown>**Transport:** multiScan200 TCP port, content, and telegram type.</p>

    | TCP port | Content                                          | Telegram type                         |
    | -------- | ------------------------------------------------ | ------------------------------------- |
    | `2115`   | Distance and RSSI, optionally with ambient light | [6](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-6-scan-data-multiscan200)   |
    | `2116`   | Ambient light only                               | [3](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-3-ambient-light)            |
    | `2117`   | IMU                                              | [7](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-7-imu-with-standard-header) |

=== "picoScan100"

    Select **Compact** or MSGPACK in the data-output settings and set the
    destination IP address and port. The factory default destination is
    `192.168.0.100:2115`. The REST API exposes the same Ethernet destination
    settings.

    *picoScan100 example: Enable Compact measurement data over UDP unicast and set the receiver destination address.*

For UDP multicast, set the destination to an address from `224.0.0.0` to
`239.255.255.255`. The network requirements are on
[UDP Unicast / Multicast](https://sickag.github.io/sick_lidar_developer_guide/shared-features/udp-unicast-multicast/#udpip-multicast).

## Wireshark Dissector {#wireshark-dissector}

SICK provides a Wireshark dissector for Compact measurement and IMU data, so you can inspect the stream field by field instead of reading raw bytes. It supports the Compact format only. Use it to confirm framing, ports, CRCs, and decoded values before you debug your own parser.

### Install the Dissector {#install-the-dissector}

1. Download and install [Wireshark](https://www.wireshark.org/download.html).
2. Download the dissector: [COMPACT_Dissector.lua](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/COMPACT_Dissector.lua).
3. In Wireshark, open **Help > About Wireshark > Folders** and copy the file to the **Personal Lua Plugins** folder.
4. Restart Wireshark.

### Decode Compact Data {#decode-compact-data}

1. Configure the sensor to output Compact data. For multiScan100 and picoScan100, select UDP and set the destination to your PC's IP address and listening port. For LRS4000 and multiScan200, use the [TCP connection](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#transport).
2. Open Wireshark and double-click the Ethernet interface connected to the sensor to start capturing.
3. Enter `compact` in the display-filter bar and press Enter. Decoded packets show `COMPACT` in the **Protocol** column.
4. Select a packet and expand the Compact tree in the packet-details pane. Inspect the telegram type, header, and measurement values, such as distance. For an IMU telegram, inspect acceleration and angular velocity instead.

On Windows, the sensor adapter must use the Private network profile; see [Getting Started](https://sickag.github.io/sick_lidar_developer_guide/getting-started/#connect-the-sensor).
If no Compact packets appear, clear the display filter first to check whether traffic arrives at all. Verify the sensor's output format, destination address, and port. If you use a non-default port, add it to the corresponding port list near the top of the Lua file, such as `CompactPorts` or `IMUPorts`, and restart Wireshark.

To disable the plug-in temporarily, choose **Analyze > Enabled Protocols** and clear its checkbox. See [Frame Layout](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#frame-layout) for the telegram structure and [Wireshark | pcap](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) for recording traffic.

### IMU Example {#imu-example}

Enable IMU output on a supported sensor and capture its IMU stream as well as the measurement stream. The video shows how to receive and inspect IMU telegrams in Wireshark.

*How to receive IMU data and dissect it with Wireshark.*

## Frame Layout {#frame-layout}

All multi-byte values are little-endian. The frame contains a start marker, a
telegram type, the type-specific payload, and a CRC32 checksum. Verify the
checksum before processing the payload. Use the authoritative
[`compact_frame.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/compact_frame.ksy)
for the complete frame layout.

## Standard Header {#standard-header}

Telegram types 3, 4, 6, and 7 start their payload with the same header. Types
1 and 2 do not. For the complete field layout, use the authoritative
[`compact_header.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/compact_header.ksy).

For type 4 with `telegram_version` 1, `payload_length` includes `sender_id`; from version 2 onwards it does not.

## Type 1: Scan Data {#type-1-scan-data}

The scan payload is a header followed by one or more modules. Each module carries per-layer metadata plus the beam data for its layers. Read the first module size from the telegram header, then use each module's `next_module_size` to find the next one; zero marks the last module. Do not assume all modules have the same size.

Read `telegram_version`, `data_content_echos`, and `data_content_beams` before parsing beam data. Versions 3 and 4 have different beam-field ordering; version 4 also adds a distance scaling factor to the module metadata. For version 4, convert a raw distance to millimeters as `distance_mm = distance_raw × distance_scaling_factor`. All segments of one scan share `frame_number` and differ by segment index. The authoritative definition is [`type_1_primary_data_spherical_coordinates.ksy` on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_1_primary_data_spherical_coordinates.ksy).

The following annotated dump shows the first bytes of a real type 1 telegram
from the [picoScan150 sample capture](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#sample-packet-captures). All values are
little-endian. Offsets are decimal.

```txt
Offset  Bytes                     Field                      Value
     0  02 02 02 02               start_of_frame
     4  01 00 00 00               telegram_type              1 (scan data)
     8  a4 0b 00 00 00 00 00 00   telegram_counter           2980
    16  2a da 8f 15 00 00 00 00   transmit_timestamp         361749034 µs
    24  04 00 00 00               telegram_version           4
    28  dc 11 00 00               size_module_0              4572 bytes
    32  00 00 00 00 00 00 00 00   segment_counter            0
    40  88 1b 00 00 00 00 00 00   frame_number               7048
    48  15 72 64 01               sender_id                  23360021 (serial number)
    52  01 00 00 00 2c 01 00 00   lines, beams per scan      1 layer, 300 beams
    60  03 00 00 00               number_of_echos_per_beam   3
    64  4a a3 8f 15 00 00 00 00   timestamp_start            361734986 µs
    72  95 b3 8f 15 00 00 00 00   timestamp_stop             361739157 µs
    80  00 00 00 00               phi                        0.0 rad
    84  c1 25 1a c0 6a 7f f1 bf   theta_start, theta_stop    -2.4086 rad (−138°), -1.8867 rad (−108.1°)
    92  00 00 80 3f               distance_scaling_factor    1.0
    96  00 00 00 00               next_module_size           0 (last module)
   100  01 03 03 00               reserved, echo/beam flags  distance + RSSI, azimuth + properties
   104  9a 00 d9 d9               beam 1, echo 1             distance 154 mm, RSSI 55769
   108  00 00 00 00 00 00 00 00   beam 1, echoes 2 and 3     no echo
   116  00 ef 0e                  properties, theta          0, 3823 → -138.0°
   119  ...                       beams 2 to 300             15 bytes each
  4604  66 ba d9 e0               CRC32                      over bytes 0 to 4603
```

The beam azimuth converts to radians as `(theta - 16384) / 5215`.

`phi` is the beam elevation angle of the scan coordinate system, and `theta`
is the beam azimuth in the XY plane, measured from +X towards +Y. The sensor
outputs `phi` with a positive sign below the XY plane: a beam that points
upwards has a negative `phi`. `phi` and `theta` are not the IMU orientation
angles roll, pitch, and yaw, and the conversion below does not transform points
into a world coordinate system.

To convert a beam to a 3D point, use `phi` (elevation), `theta` (azimuth), and the distance `d`:

```txt
x = d · cos(phi) · cos(theta)
y = d · cos(phi) · sin(theta)
z = −d · sin(phi)
```

The minus sign puts beams with positive `phi` below the XY plane. SICK's
[sick_perception_sdk](https://github.com/SICKAG/sick_perception_sdk) and
[sick_scan_xd](https://github.com/SICKAG/sick_scan_xd) use the same conversion.
On the single-plane LRS4000 and picoScan100, `phi` is 0, so `z` is 0.

For the axis directions and the mounting pose, see
[Coordinate System](https://sickag.github.io/sick_lidar_developer_guide/shared-features/coordinate-system/).

## Type 2: IMU {#type-2-imu}

A flat, fixed-size payload from the integrated inertial measurement unit. It
has no standard Compact header and no optional fields. IMU output is available
on multiScan100 and picoScan100; sampling and available fields depend on the
product. The LRS4000 provides IMU data through CoLa events or
`GET /api/InertialMeasurementUnit`, not as a Compact telegram. The authoritative Compact layout is
[`type_2_imu.ksy` on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_2_imu.ksy).

Do not infer the IMU time base from the Compact type number. Before comparing
timestamps across devices or interfaces, check which clock each stream uses
and whether that clock is synchronized. See
[LiDAR Timestamp Time Bases](https://sickag.github.io/sick_lidar_developer_guide/shared-features/time-synchronization/#lidar-timestamp-time-bases).

The data is specified in the following coordinate system based on the DIN 70000
system: The x-axis lies on the 90° beam of the 0° plane. The y-axis is
perpendicular to the x-axis and lies in the 0° plane. The y-values increase in
the counter rotation direction (right-handed system). The z-axis is
perpendicular to the y-axis and the top of the device points towards increasing
z-values.

Roll, pitch, and yaw are rotations about X, Y, and Z. They describe the sensor
orientation, not the beam angles of the [scan data](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-1-scan-data).

![IMU coordinate system showing the x, y, and z axes and their rotation directions](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/imu-coordinate-system.png){ width="520" }
*IMU axes and roll, pitch, and yaw rotation directions based on DIN 70000; these are distinct from scan-beam angles.*

## Type 3: Ambient Light {#type-3-ambient-light}

The ambient-light image of the multiScan200 is sent as a separate telegram.
The sensor captures it passively through the same receiver as the distance
data. It follows the [standard header](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#standard-header).

Distance and ambient-light data measured at the same time share the same
`frame_number`. Use the authoritative
[`type_3_ambient_light.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_3_ambient_light.ksy)
for the complete payload layout.

## Type 4: Encoder {#type-4-encoder}

Reports an external rotary encoder attached to a moving axis (picoScan150).
One encoder telegram is sent per scan frame and linked to it by `frame_number`.
It follows the [standard header](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#standard-header).

See [3D With 2D LiDARs](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/3d-with-2d-lidars/) for how to fuse encoder and scan data.

Use the authoritative [`type_4_encoder.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_4_encoder.ksy) for the complete payload layout.

## Type 6: Scan Data (multiScan200) {#type-6-scan-data-multiscan200}

The scan data of the multiScan200. One telegram carries one segment: a block
of columns (slots), each with all layers. It follows the [standard
header](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#standard-header).

On multiScan270, `frame_time_stamp` (scan frame start) and `transmit_timestamp`
use the sensor system clock in microseconds since the Unix epoch. When PTP
synchronizes the clock, both fields follow that clock.

Convert each pixel to a 3D point with the [formula for type 1](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-1-scan-data), using the elevation angle of its layer as `phi` and the azimuth angle of its column as `theta`. Use the authoritative [`type_6_primary_data_multiscan200.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_6_primary_data_multiscan200.ksy) for the complete segment header and data-block layout.

For interlaced scan configurations, `number_of_interlace_steps` is greater than 1 and consecutive frames must be combined to cover the full field of view; `current_interlace_index` identifies each frame's position in that sequence. Configured data reduction can also leave zero-filled distance and RSSI values in the fixed-size Compact segment, including for angles outside the selected range. A zero value alone therefore does not mean that the beam or column is absent.

## Type 7: IMU with Standard Header {#type-7-imu-with-standard-header}

The IMU data of the multiScan200. The measurement fields match [type 2](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-2-imu), but the payload starts with the [standard header](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#standard-header) and has no `telegram_version` field of its own.

On multiScan270, the IMU timestamp records when the sample was captured, in
microseconds since the Unix epoch. It follows the same system clock as the
[type 6 scan timestamps](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-6-scan-data-multiscan200); it is not time since
power-up. The first PTP synchronization can cause a jump in these timestamps,
and later clock corrections are gradual. See
[PTP Time Synchronization](https://sickag.github.io/sick_lidar_developer_guide/shared-features/time-synchronization/#ptp-time-synchronization).

Use the authoritative [`type_7_imu_standard_header.ksy` definition on GitHub](https://github.com/SICKAG/KaitaiStructDescriptions/blob/public/formats/type_7_imu_standard_header.ksy) for the complete payload layout.

## Measurement Data Conventions {#measurement-data-conventions}

### Azimuth Angles {#azimuth-angles}

The `theta` values within a segment are monotonically
increasing. For a 360° sensor, a segment that crosses the +180°/−180° boundary
can therefore continue beyond 180° instead of wrapping immediately to a
negative value. In the example below, the blue segment runs from 160° to 189°,
while the following green segment uses −170° to −141°. Preserve this ordering
while parsing; normalize the angles only afterwards if your application needs
the range (−180°, 180°].

![Azimuth angles of segments crossing the 180-degree boundary](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/azimuth-angle-wrap.png){ width="360" }
*Azimuth values remain monotonically increasing within a segment.*

### Segment Counters {#segment-counters}

Normally, the segment counter is between `0` and
`number_of_segments - 1` and increases with the azimuth. The multiScan100 has
one exception: when most beams in a segment lie beyond 180°, that segment
belongs to the next frame and receives counter `0`. With 30° segments, an
angle-only calculation would produce counter `12`, which wraps to `0`. Use the
transmitted counter rather than deriving it from `theta`.

![Segment counter at the 180-degree boundary](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/segment-counter-wrap.png){ width="480" }
*The blue segment belongs mainly to the next frame and therefore receives counter 0.*

### RSSI Values {#rssi-values}

Compact and MSGPACK represent RSSI as a dimensionless 16-bit
unsigned integer. Treat the full range from `0` to `65535` as valid, although a
device may never reach the maximum. RSSI is not standardized, so absolute
values are not directly comparable between device families.

Some device outputs scale an internally measured 8-bit RSSI value depending on
the output format:

<p class="table-caption" markdown>**RSSI Values:** format, bit depth, and conversion.</p>

| Format | Bit depth | Conversion |
| --- | --- | --- |
| Compact type 1 | 16-bit | `16bit = (8bit / 255) × 65535` |
| MSGPACK | 16-bit | `16bit = (8bit / 255) × 65535` |
| `LMDscandata` (CoLa) | 8-bit | none; value `254` = reflector detected; this representation is compatible with TiM5/7 |

For example, an internal 8-bit value of `1` becomes `257` (`0x0101`) in
16-bit output. The low byte equals the high byte (for example `0xe6e6`), which
is expected.

### Bit Fields and Beam Properties {#bit-fields-and-beam-properties}

`data_content_echos`,
`data_content_beams`, and each beam's `properties` value are bit fields. Test
bit `i` with `(value & (1 << i)) != 0`; do not interpret the complete decimal
value as a single state. In `properties`, bit 0 means that a reflector was
detected for at least one echo of the beam. This can be treated as applying to
the last echo because a reflector echo is not physically followed by another
echo on the same beam. Bits 1 through 7 are reserved and must be ignored.

### Segments (LRS4000) {#segments-lrs4000}

LRS4000 sends one Compact scan telegram per frame. The `DataOutputRange`
setting replaces measurements outside the selected angles with zeros; it does
not reduce the telegram size.

### Segments (picoScan100) {#segments-picoscan100}

The picoScan100 scans a range of 276°. One 276° rotation of the scan layer is one scan (frame). For output, each scan is split into segments of a fixed angular size:

<p class="table-caption" markdown>**Segments (picoScan100):** scanning frequency, segment size, and segments at 276°.</p>

| Scanning frequency | Segment size | Segments at 276° |
| --- | --- | --- |
| ≤ 25 Hz | 30° | 10 |
| ≥ 30 Hz | 60° | 5 |

![picoScan100 scan segments](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/img/data-format-picoscan-scan-segments.png)
*Example of 30° scan segments within the 276° scan range.*

Segment boundaries do not move when you reduce the scan range. Measured values in hidden angle ranges are filled with zeros, and a segment that is completely hidden is not sent. Example: 180° (−90° to +90°) at 40 Hz gives 4 segments.

### Segments (multiScan100) {#segments-multiscan100}

The multiScan100 captures a 360° frame across its scan layers and divides the
output into time-based segments. Each segment contains data from all scan
layers, but the azimuth ranges of those layers do not necessarily line up
spatially. Raw output keeps the original layer timing. Rectified output aligns
the layer start angles as closely as possible and adds at least one segment
interval of latency. See the [multiScan100 overview](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/)
for device-specific output context.

![multiScan100 scan segments](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan100/img/data-format-multiscan-scan-segments.png)
*A 360° frame split into twelve 30° segments, each with its own time stamp.*

Each segment covers a different time within the rotation, so `t0` to `t11`
increase in the scan direction. Use the per-segment time stamps rather than the
frame time when you fuse the data with motion or another sensor.

## Sample Packet Captures {#sample-packet-captures}

Downloads, reference pictures, and recorded capture settings are on the
device-specific Sample Data pages:
[LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/sample-data/),
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/sample-data/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/sample-data/), and
[picoScan100](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/).

## Bandwidth Calculator {#bandwidth-calculator}

Estimate Compact scan frame sizes, segment counts, and network traffic for
supported devices and scan settings. The optional IMU and encoder estimates
model IMU output at 100 Hz independently of the scan rate and encoder output
once per scan frame.

<noscript>This calculator requires JavaScript.</noscript>
<div class="calculator" data-bandwidth-calculator>
<form class="calculator__form">
<p class="calculator__heading">Device and Compact Output</p>
</form>
<div class="calculator__results">
<p class="calculator__heading">Estimated Result</p>
<div data-bandwidth-results aria-live="polite"></div>
<p class="calculator__status" data-bandwidth-status data-state="info" aria-live="polite">Loading the calculator…</p>
</div>
</div>

Remarks:

* The calculator provides an estimate of bandwidth requirements. It considers scan data and selected IMU or encoder telegrams, but not additional configuration traffic.
* Ensure that your network infrastructure can handle the estimated bandwidth to avoid data loss or latency issues.
