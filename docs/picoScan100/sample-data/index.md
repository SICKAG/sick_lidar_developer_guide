# picoScan100 Sample Data: PCAP, PCD, ROS Bags

> Download picoScan150 sample captures, point clouds, ROS 1 and ROS 2 bags, and a parameter backup, with file sizes and SHA-256 checksums.

Source: https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/

# Sample Data {#sample-data}

Use these files to test a decoder, a point-cloud pipeline, or a viewer
before a sensor is available. This page covers the picoScan120 and the
picoScan150. All files come from a picoScan150; the Model and firmware
column names the source device. Sample data from a picoScan120 is not yet
available.

## Scan Captures and Point Clouds {#pcap-and-pcd}

<p class="table-caption" markdown>**PCAP and PCD samples:** format, source device and firmware, captured data, frames, size, SHA-256 checksum, and how to open each file.</p>

| Format            | File                                                                                                                           | Model and firmware   | Captured data                               | Frames | Size   | SHA-256        | How to open                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------- | ------------------------------------------- | ------ | ------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| PCAP, LMDscandata | [picoscan150-lmdscandata-tcp-3-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-lmdscandata-tcp-3-frames.pcap.gz) | picoScan150, `2.3.3` | LMDscandata scan data                       | 3      | 15 KB  | `b9d3801918f8` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/)                                                                                       |
| PCAP, Compact     | [picoscan150-compact-udp-3-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-compact-udp-3-frames.pcap.gz)         | picoScan150, `2.3.3` | Compact scan data with IMU and encoder data | 3      | 43 KB  | `c6eb0cea5452` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) with the [Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector) |
| PCAP, MSGPACK     | [picoscan150-msgpack-udp-2-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-msgpack-udp-2-frames.pcap.gz)         | picoScan150, `2.3.3` | MSGPACK scan data with IMU and encoder data | 2      | 39 KB  | `c2a0a1eea147` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/)                                                                                       |
| PCD               | [picoscan150-sample-cloud.pcd](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-sample-cloud.pcd)                                 | picoScan150, `2.3.3` | Point cloud with 9,259 points               | 4      | 148 KB | `1f9c239e4102` | [CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/)                                                                                  |

Open the `.pcap.gz` files directly in Wireshark. Use the
[Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector) for the Compact scan data.
These contain only measurement traffic with original packet bytes and
timestamps. The sensor address is `192.168.0.1` and the receiver address is
`192.168.0.100`; offline inspection does not require matching addresses.
Enable IPv4 reassembly if the UDP packets are IP-fragmented, and group scan segments by `frame_number`.

## WebSocket Examples {#websocket-examples}

The PCAP file contains captured WebSocket traffic for the `DeviceStatus` event. The text
file shows the corresponding registration and deregistration requests and
responses. See [WebSocket Events](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/websocket-events/) for
the event API.

<p class="table-caption" markdown>**WebSocket samples:** file, content, size, and SHA-256 checksum.</p>

| Format | File                                                                                                                         | Content                                                 | Size  | SHA-256        |
| ------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----- | -------------- |
| PCAP   | [picoscan150-websocket-device-status.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-websocket-device-status.pcap.gz) | WebSocket `DeviceStatus` event traffic                  | 1 KB  | `ad0c0a9a5659` |
| Text   | [picoscan150-websocket-device-status.txt](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-websocket-device-status.txt)         | `DeviceStatus` registration and deregistration exchange | 475 B | `781b7aa487f7` |

### Capture Settings for the Sample Data {#picoscan150-capture-settings}

Encoder positions use fixed-velocity mode, not physical encoder measurements.

![picoScan150 planar scan showing orange measurement points on an XY grid with distance in meters](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/picoscan150-sample-reference.png)
*picoScan150 reference view: planar scan points on an XY grid, with distance in meters. This reference picture shows scene context, not synchronized with any PCAP frames.*

<p class="table-caption">picoScan150 settings:</p>

| Setting             | Value                         |
| ------------------- | ----------------------------- |
| Device and firmware | picoScan150, firmware `2.3.3` |
| Scan connection     | receiver port `2115`          |
| IMU connection      | receiver port `7503`          |
| Encoder connection  | receiver port `7504`          |

<p class="table-caption">Additional recorded settings:</p>

| Setting                                          | Value                                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Performance profile                              | `3`: 20 Hz, 0.1°                                                              |
| Echo filter                                      | All echoes (`FREchoFilter = 1`); three echoes per beam                        |
| Angle, distance, interval, and averaging filters | Disabled (except: MSGPACK used Interval Filter 10)                            |
| Encoder settings                                 | Fixed velocity (`EncSetting = 4`); reported speed `1000`; `EncResolution = 1` |

## ROS 1 Example Bags {#ros-1-example-bags}

These ROS 1 recordings contain `cloud_unstructured_fullframe` point clouds.
Convert a `.bag` file for ROS 2 playback as described in
[Replay a Recording](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/#replay-a-recording).

<p class="table-caption" markdown>**ROS 1 bags:** picoScan150 recordings with frame count, size, checksum, and how to open.</p>

| Format             | File                                                                                                                          | Model and firmware            | Content                                                                                            | Frames | Size   | SHA-256        | How to open                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------- | ------ | ------ | -------------- | -------------------------------------------------------------------------- |
| ROS 1 bag (`.bag`) | [picoScan150_S1.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S1.bag) | picoScan150, firmware unknown | Electronic production: static scenario; mobile robot with camera, 14.7 s                           | 222    | 376 MB | `e29c9b2233f6` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S2.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S2.bag) | picoScan150, firmware unknown | Electronic production: dynamic scenario; mobile robot with camera, 14.7 s                          | 221    | 376 MB | `5ea01c560fc4` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S3.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S3.bag) | picoScan150, firmware unknown | Electronic production: dynamic scenario with a person walking by; mobile robot with camera, 14.7 s | 221    | 376 MB | `6b9bd0166d9d` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S4.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S4.bag) | picoScan150, firmware unknown | Electronic production: approaching a manufacturing cell; mobile robot with camera, 14.7 s          | 222    | 376 MB | `bc921b788474` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S5.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S5.bag) | picoScan150, firmware unknown | Logistics: approaching a pallet; mobile robot with camera, 14.7 s                                  | 222    | 376 MB | `5eca597c98f0` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S6.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S6.bag) | picoScan150, firmware unknown | Logistics: long corridor; mobile robot with camera, 29.7 s                                         | 447    | 759 MB | `1e74aa1d9a45` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |
| ROS 1 bag (`.bag`) | [picoScan150_S7.bag](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/picoScan150/picoScan150_S7.bag) | picoScan150, firmware unknown | Electronic production: AMR driving by; mobile robot with camera, 29.7 s                            | 446    | 759 MB | `02207a218df3` | [ROS bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |

## ROS 2 Example Bags {#ros-2-example-bags}

Each ZIP archive contains a ROS 2 MCAP bag folder and its `metadata.yaml`.
Extract the archive, then play the bag folder with `ros2 bag play`. The
recordings were created with ROS 2 Kilted.

<p class="table-caption" markdown>**ROS 2 bags:** driver, topic, cloud message count, duration, archive size, SHA-256 checksum, and how to open.</p>

| Example      | File                                                                                                             | Topic and Fixed Frame                      | Cloud messages | Duration | Size    | SHA-256        | How to open                                                                                                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------- | -------- | ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Native ROS 2 | [picoscan150-native-ros2-bag.zip](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-native-ros2-bag.zip)             | `/cloud/all_points` `picoScan150_23360021` | 21             | 1.0 s    | 497 KB  | `5c886fbba0dd` | [Play a ROS 2 bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/#replay-a-recording), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/)                                                                         |
| sick_scan_xd | [picoscan150-sick-scan-xd-ros2-bag.zip](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-sick-scan-xd-ros2-bag.zip) | `/cloud_unstructured_fullframe` `world`    | 66             | 3.2 s    | 1.52 MB | `f011f907a7a5` | [`sick_scan_xd`](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#sick_scan_xd), [Play a ROS 2 bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/#replay-a-recording), [RViz2](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/) |

## JSON Parameter Configuration {#json-parameter-configuration}

The JSON file is an unencrypted picoScan150 parameter backup.
<p class="table-caption" markdown>**Parameter configuration:** file, purpose, size, and SHA-256 checksum.</p>

| File                                                                                                     | Purpose                      | Size    | SHA-256        |
| -------------------------------------------------------------------------------------------------------- | ---------------------------- | ------- | -------------- |
| [picoscan150-parameter-backup.json](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-parameter-backup.json) | picoScan150 parameter backup | 85.7 KB | `a5d8bbc32e76` |

## Previous Compact Capture and Point Cloud {#previous-compact-capture-and-point-cloud}

The previous [Compact PCAP](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-compact-scan-imu-encoder-udp-3-frames.pcap.gz) and its
[point cloud](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/sample-data/picoscan150-scan-frame-3668.pcd) remain available
for projects that use the earlier captures. Use the files above for new work.
