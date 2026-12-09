# picoScan100 Sample Data: pcap, PCD, ROS Bags

> Download picoScan150 sample data: Compact pcap captures, PCD point clouds, and ROS bags, with firmware, frames, and SHA-256 checksums.

Source: https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/

# Sample Data {#sample-data}

Use these files to test a decoder, a point-cloud pipeline, or a viewer
before a sensor is available. This page covers the picoScan120 and the
picoScan150. All files come from a picoScan150; the Model and firmware
column names the source device. Sample data from a picoScan120 is not yet
available.

The page separates the Compact/PCD sample from the ROS bag samples.

## Compact and PCD {#compact-and-pcd}

<p class="table-caption" markdown>**Files:** sample data by format, with source device and firmware, content, frames, size, SHA-256 checksum, and how to open it.</p>

| Format                      | File                                                                                                                                                     | Model and firmware            | Content                                                                                            | Frames                 | Size   | SHA-256        | How to open                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------- | ------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Compact pcap                | [picoscan150-compact-scan-imu-encoder-udp-3-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-compact-scan-imu-encoder-udp-3-frames.pcap.gz) | picoScan150, `2.3.3.0R`       | First three frames of the 1 s capture with 3 encoder and 8 IMU telegrams                           | 3                      | 33 KB  | `53f5dd0dbeb2` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) with the [Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector) |
| PCD                         | [picoscan150-scan-frame-3668.pcd](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-scan-frame-3668.pcd)                                                     | picoScan150, `2.3.3.0R`       | Frame 3668 of the 3-frame capture, 2,769 points                                                    | 1                      | 53 KB  | `cd18e6a04112` | [CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/)                                                                                  |

Open the three-frame `.pcap.gz` directly in Wireshark with the
[Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector).
It contains only measurement traffic with original packet bytes and
timestamps. The sensor address is `192.168.0.1` and the receiver address is
`192.168.0.100`; offline inspection does not require matching addresses.
Enable IPv4 reassembly for UDP and group scan segments by `frame_number`.

### Capture Settings {#picoscan150-capture-settings}

Encoder positions use fixed-velocity mode, not physical encoder measurements.

![picoScan150 planar scan showing orange measurement points on an XY grid with distance in meters](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/picoscan150-compact-sample-reference.png)
*picoScan150 reference view: planar scan points on an XY grid, with distance in meters.*

<p class="table-caption">picoScan150 settings and recorded UDP scan, IMU, and encoder data.</p>

| Setting | Value in this recording |
| --- | --- |
| Device and firmware | picoScan150, firmware `2.3.3.0R` |
| Scan connection | Sensor UDP port `52593` → receiver port `2115`; Compact (`ScanDataFormat = 2`) |
| Scan telegrams | 15 type 1 telegrams, version 4; three complete five-segment frames |
| IMU connection and telegrams | Sensor UDP port `46180` → receiver port `7503`; eight type 2 telegrams |
| Encoder connection and telegrams | Sensor UDP port `41656` → receiver port `7504`; three type 4 telegrams, version 1 |

<p class="table-caption">Additional recorded settings.</p>

| Setting | Value in this recording |
| --- | --- |
| Duration | 0.085304 s |
| Performance profile | `6`: 30 Hz, 0.1°; −138° to +138° |
| Echo filter | All echoes (`FREchoFilter = 1`); three echoes per beam |
| Angle, distance, interval, and averaging filters | Disabled |
| Encoder settings | Fixed velocity (`EncSetting = 4`); reported speed `1000`; `EncResolution = 1` |

Wireshark filter:
`ip.src == 192.168.0.1 && (udp.dstport == 2115 || udp.dstport == 7503 || udp.dstport == 7504)`.
The reference picture shows scene context, not synchronized PCAP frames.

## ROS Bags {#ros-bags}

These are ROS 1 files; convert them for ROS 2 as described on
[ROS Bag \| db3](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/#replay-a-recording).
Their frames count the `cloud_unstructured_fullframe` point clouds.

<p class="table-caption" markdown>**ROS Bags:** picoScan150 recordings with frame count, size, checksum, and how to open.</p>

| Format | File | Model and firmware | Content | Frames | Size | SHA-256 | How to open |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ROS 1 bag (`.bag`) | [picoScan150_S1.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S1.bag) | picoScan150, firmware unknown | Electronic production: static scenario; mobile robot with camera, 14.7 s | 222 | 376 MB | `e29c9b2233f6` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S2.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S2.bag) | picoScan150, firmware unknown | Electronic production: dynamic scenario; mobile robot with camera, 14.7 s | 221 | 376 MB | `5ea01c560fc4` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S3.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S3.bag) | picoScan150, firmware unknown | Electronic production: dynamic scenario with a person walking by; mobile robot with camera, 14.7 s | 221 | 376 MB | `6b9bd0166d9d` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S4.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S4.bag) | picoScan150, firmware unknown | Electronic production: approaching a manufacturing cell; mobile robot with camera, 14.7 s | 222 | 376 MB | `bc921b788474` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S5.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S5.bag) | picoScan150, firmware unknown | Logistics: approaching a pallet; mobile robot with camera, 14.7 s | 222 | 376 MB | `5eca597c98f0` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S6.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S6.bag) | picoScan150, firmware unknown | Logistics: long corridor; mobile robot with camera, 29.7 s | 447 | 759 MB | `1e74aa1d9a45` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S7.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S7.bag) | picoScan150, firmware unknown | Electronic production: AMR driving by; mobile robot with camera, 29.7 s | 446 | 759 MB | `02207a218df3` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
