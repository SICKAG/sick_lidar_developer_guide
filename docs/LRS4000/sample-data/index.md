# LRS4000 Sample Data: pcap and PCD Downloads

> Download LRS4000 sample data: Compact pcap captures and PCD point clouds, with model, firmware, frames, and SHA-256 checksums.

Source: https://sickag.github.io/sick_lidar_developer_guide/LRS4000/sample-data/

# Sample Data {#sample-data}

Use these files to test a decoder, a point-cloud pipeline, or a viewer
before a sensor is available. The table lists the published Compact pcap and
one representative PCD frame.

## Compact and PCD {#compact-and-pcd}

<p class="table-caption" markdown>**Files:** sample data by format, with source device and firmware, content, frames, size, SHA-256 checksum, and how to open it.</p>

| Format                      | File                                                                                                                 | Model and firmware           | Content                                                          | Frames | Size   | SHA-256        | How to open                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------- | ------ | ------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Compact pcap                | [lrs4000-compact-scan-tcp-3-frames.pcap.gz](https://sickag.github.io/sick_lidar_developer_guide/assets/LRS4000/sample-data/lrs4000-compact-scan-tcp-3-frames.pcap.gz) | LRS4581R-230001, `1.10.0.0R` | First three frames of the 1 s capture                            | 3      | 140 KB | `db05b8c25667` | [Wireshark](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/) with the [Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector) |
| PCD                         | [lrs4000-scan-frame-3525.pcd](https://sickag.github.io/sick_lidar_developer_guide/assets/LRS4000/sample-data/lrs4000-scan-frame-3525.pcd)                             | LRS4581R-230001, `1.10.0.0R` | Frame 3525 of the 3-frame capture, 6,882 points                  | 1      | 131 KB | `f721a405d6a9` | [CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/)                                                                                  |

Open the three-frame `.pcap.gz` directly in Wireshark with the
[Compact dissector](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#wireshark-dissector).
It contains only measurement traffic with original packet bytes and
timestamps. The sensor address is `192.168.0.1` and the receiver address is
`192.168.0.100`; offline inspection does not require matching addresses.
Enable TCP stream reassembly and use **Follow TCP Stream** because a telegram
spans multiple packets.

### Capture Settings {#lrs4000-capture-settings}

![LRS4000 planar scan showing blue and green measurement points on a distance grid with coordinate axes](https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/lrs4000-compact-sample-reference.png)
*LRS4000 reference view: planar scan points on a grid, with distance in meters.*

<p class="table-caption">LRS4000 settings and recorded TCP scan data.</p>

| Setting | Value in this recording |
| --- | --- |
| Device and firmware | LRS4581R-230001, firmware `1.10.0.0R` |
| Scan connection | Sensor TCP port `2115` → receiver port `49455`; Compact (`ScanDataFormat = 2`) |
| Scan telegrams | Three complete type 1 telegrams, version 4; no partial telegrams |

<p class="table-caption">Additional recorded settings.</p>

| Setting | Value in this recording |
| --- | --- |
| Duration | 0.204162 s |
| Scan configuration | 12.5 Hz, 0.04°; −180° to +180° |
| Scan geometry | One module, one layer, 9,000 beams, three echoes per frame |
| Filters | All echoes; particle, mean, median, and radial-distance filters disabled |
| Distance scale | `ScanDataScaleFactor = 2` |

Wireshark filter: `ip.addr == 192.168.0.1 && tcp.port == 2115`. The reference
picture shows scene context, not synchronized PCAP frames.
