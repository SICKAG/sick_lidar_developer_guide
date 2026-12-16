# multiScan200 Sample Data: pcap and PCD Downloads

> Download multiScan200 sample data: Compact pcap captures and PCD point clouds, with model, firmware, frames, and SHA-256 checksums.

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/sample-data/

# Sample Data {#sample-data}

Use these files to test a decoder, a point-cloud pipeline, or a viewer
before a sensor is available. The table lists the published Compact pcap and
one representative PCD frame.

## Compact and PCD {#compact-and-pcd}

<p class="table-caption" markdown>**Files:** sample data by format, with source device and firmware, content, frames, size, SHA-256 checksum, and how to open it.</p>

| Format                      | File                                                                                                                                                        | Model and firmware       | Content                                                                                                 | Frames | Size    | SHA-256        | How to open                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------- | ------ | ------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Compact pcap                | [multiscan270-compact-scan-ambient-imu-tcp-3-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan200/sample-data/multiscan270-compact-scan-ambient-imu-tcp-3-frames.pcap.gz) | multiScan270, `1.1.0.0R` | First three frames (interlace indices 2, 3, and 0) with their ambient-light images and 15 IMU telegrams | 3      | 2.06 MB | `a13c87e9b381` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) with the [Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector) |
| PCD                         | [multiscan270-scan-frame-10803.pcd](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan200/sample-data/multiscan270-scan-frame-10803.pcd)                                                   | multiScan270, `1.1.0.0R` | Frame 10803 of the 3-frame capture, 92,858 points                                                       | 1      | 1.76 MB | `fcfc73a09d92` | [CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/)                                                                                  |

Open the three-frame `.pcap.gz` directly in Wireshark with the
[Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector).
It contains only measurement traffic with original packet bytes and
timestamps. The sensor address is `192.168.0.1` and the receiver address is
`192.168.0.100`; offline inspection does not require matching addresses.
Enable TCP stream reassembly and use **Follow TCP Stream** because a telegram
spans multiple packets.

### Capture Settings {#multiscan270-capture-settings}

![multiScan270 Sentio Direct view showing a 3D point cloud above a grayscale ambient-light image of the outdoor scene](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/multiscan270-compact-sample-reference.png)
*multiScan270 reference view: Sentio Direct point cloud above the ambient-light image.*

<p class="table-caption">multiScan270 settings and recorded TCP scan, ambient-light, and IMU data.</p>

| Setting | Value in this recording |
| --- | --- |
| Device and firmware | multiScan270, firmware `1.1.0.0R` |
| Output mode | TCP Compact (`dataOutputMode = 1`) |
| Scan connection | Sensor `192.168.0.1:2115` to receiver port `59003`; three complete type 6 telegrams, version 1 |
| Ambient-light connection | Sensor `192.168.0.1:2116` to receiver port `59004`; three complete type 3 telegrams, version 1; 592 × 192 pixels |
| IMU connection | Sensor `192.168.0.1:2117` to receiver port `59005`; 15 complete type 7 telegrams, version 1 |

<p class="table-caption">Additional recorded settings.</p>

| Setting | Value in this recording |
| --- | --- |
| Duration | 0.155552 s |
| Scan content | Distance, RSSI, echo properties, and ambient light |
| Scan geometry | One segment per frame; 592 columns, 192 layers, three echoes; 192 ambient-light layers included |
| Performance profile | `12`: 20 Hz frame rate; four interlace steps per full scan (5 Hz full-scan rate) |
| Configured angular range and resolution | Azimuth −138° to +138°, 0.4662° per frame; elevation −22.5° to +22.5°, 0.2344° |
| Ambient-light vertical setting | Matching (`ambientPixelCountVertical = 1`), not full vertical pixel count |
| Echo and particle filters | All echoes (`FREchoFilter = 1`); particle filter enabled, minimum one neighbor, `distanceThreshold = 500` |
| Other filters | Interval, angle-range/focus, and blooming filters disabled |
| Recording boundary | All three scan and ambient-light frames are complete |

Wireshark filter:
`ip.addr == 192.168.0.1 && (tcp.port == 2115 || tcp.port == 2116 || tcp.port == 2117)`.
Combine the four interlace indices before treating the scan as full coverage.
The reference picture shows scene context, not synchronized PCAP frames.
