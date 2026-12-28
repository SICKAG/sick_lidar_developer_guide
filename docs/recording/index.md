# LiDAR Recording Methods: Sentio Direct, pcap, ROS Bag, JSON

> Choose how to capture SICK LiDAR data, from raw packets and ROS topics to structured recordings and custom applications.

Source: https://sickag.github.io/sick_lidar_developer_guide/recording/

# Choose a Recording Method {#choose-a-recording-method}

Choose a recording approach based on what you need to preserve and how you
plan to inspect or replay it. The Recording section currently covers five
options:

* [Sentio Direct Recorder \| ZIP and .sc](https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/): record and replay scenarios in the browser on multiScan200 (ZIP) or with the separate recorder on LRS4000, multiScan100, and picoScan100 (`.sc`).
* [Wireshark \| pcap](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/): capture raw Ethernet traffic for network or protocol troubleshooting and preserve exactly what was transmitted.
* [ROS Bag \| db3](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/): record ROS topics for familiar playback and repeatable robotics testing; requires a running ROS setup.
* [ScanSegmentAPI \| JSON](https://sickag.github.io/sick_lidar_developer_guide/recording/scansegmentapi-json/): store Compact or supported MSGPACK measurements as portable JSON for offline analysis and automated tests.
* [sick_perception_sdk](https://sickag.github.io/sick_lidar_developer_guide/recording/sick-perception-sdk/): build custom C++ applications that acquire Compact data, create point clouds, and convert output such as PCD; requires a development setup.

These methods capture at different layers and are not interchangeable. A
Sentio Direct Recorder saves measurement scenarios; a packet capture is useful
when you need the exact wire traffic; a ROS bag stores ROS messages;
ScanSegmentAPI stores structured measurement data; and the SDK is a
development library for building a custom application.

If you are unsure, start with [Sentio Direct Recorder](https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/) for a
supported measurement scenario, [ROS Bag](https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/) when your
application already runs in ROS, [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) for a
communication problem, or [ScanSegmentAPI](https://sickag.github.io/sick_lidar_developer_guide/recording/scansegmentapi-json/) for
JSON recordings.

Sample files per device family are on the Sample Data pages of the
[LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/sample-data/), [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/sample-data/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/sample-data/), and [picoScan100](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/).
