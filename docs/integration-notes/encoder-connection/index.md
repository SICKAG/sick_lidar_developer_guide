# Encoder Connection for LRS4000 and picoScan150

> Connect and configure an encoder for LRS4000 or picoScan150 measurements and 3D point cloud recording.

Source: https://sickag.github.io/sick_lidar_developer_guide/integration-notes/encoder-connection/

# Encoder Connection {#encoder-connection}

Compatible with: LRS4000 picoScan100

Connect an incremental encoder to the LRS4000 or picoScan150 to monitor motion, add position information to measurement data, or record a 3D point cloud on the sensor.

## Before You Start {#before-you-start}

- Use an incremental encoder with compatible HTL signals and supply voltage. The sensor input frequency must not exceed 50 kHz.
- For picoScan150, encoder support requires the encoder license.
- Connect the sensor to your network and open Sentio Direct at its configured address. The factory default is `192.168.0.1`. Sign in as **Service** to change the encoder settings.
- Switch off the supply before wiring. Check the system plug and cable pin assignments rather than relying on wire colors alone.

## Choose an Encoder Mode {#choose-an-encoder-mode}

Choose the mode that matches the encoder signals. Both devices provide pulse, phase, and level direction modes.

<p class="table-caption" markdown>**Encoder modes:** signal inputs and direction information.</p>

| Mode | Inputs | Direction |
| --- | --- | --- |
| Pulses | Increment signal on input 1 | Not determined from the single signal |
| Phase | Two signals on inputs 1 and 2, offset by 90° | Determined from which signal leads |
| Level | Inputs 1 and 2 | On LRS4000, input 1 carries pulses and input 2 indicates direction by its level |

Incremental counts are relative, not an absolute position that remains known after a power cycle. Establish a reference position and reset the count when your application needs a known origin. The LRS4000 does not process an encoder Z/index signal; picoScan150 has configurable reference inputs.

## Connect the Encoder {#connect-the-encoder}

The picoScan150 uses the digital I/O pins on its system plug; the LRS4000 has a separate **IOs and Encoder** connector. Switch off power before making connections and verify the pin assignments and electrical ratings of your exact encoder, plug, and cables.

<p class="table-caption" markdown>**Sensor connections:** encoder input and reference pins for two connector examples.</p>

| Connection | picoScan150, 5-pin system plug 2116047 | LRS4000, 8-pin I/O connector |
| --- | --- | --- |
| Encoder input 1 | `IN1/OUT1`, pin 4 | `IN1`, pin 1 |
| Encoder input 2 | `IN2/OUT2`, pin 2 | `IN2`, pin 2 |
| Signal reference | `GND`, pin 3 | `GND INx/OUTx`, pin 7 |

Use the second input for phase or level mode. Connect the encoder common reference according to the encoder and sensor operating instructions. The picoScan150 system plug's supply pins are `Vs` on pin 1 and `GND` on pin 3. Other [picoScan150 system plugs](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/electrical-connection/) have different pin assignments. The LRS4000 has a separate [power connector](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/electrical-connection/#pwr); see also its [I/O connector pinout](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/electrical-connection/#ios-and-encoder).

### Example Components for picoScan150 {#example-components-for-picoscan150}

This example connects a [picoScan150 PICS150-01000 Prime-1](https://www.sick.com/ag/en/catalog/products/lidar-and-radar-sensors/lidar-sensors/picoscan100/pics150-01000-prime-1/p/p677849) and a [DFS60I-S4EC01024 incremental encoder](https://www.sick.com/ag/en/catalog/produkte/motion-control-sensoren/inkremental-encoder/dfs60/dfs60i-s4ec01024/p/p556401) through a [DSC-1205T000025KM0 T-splitter](https://www.sick.com/ag/en/catalog/products/network-and-connection-technology/connectors-and-cables/y-and-t-splitters/dsc-1205t000025km0/p/p313733). A power supply and shielded cables complete the setup.

![picoScan150 and DFS60 encoder connected to a power supply through a T-splitter and cables](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-wiring-example.png)
*picoScan150 example: power supply, T-splitter, encoder, and connecting cables. [Open the full-size diagram](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-wiring-example.png).*

The diagram shows these components:

- **Power supply to splitter:** `YF2A64-050XXXXLEAX`, 5-pin connector with open wire ends.
- **Splitter to picoScan150:** `YF2A15-010UB5M2A15`, 5-pin connecting cable.
- **Splitter to encoder:** `YM2A25-050UB6XLEAX`, cable with open wire ends, and `DOS-1208-GA01`, the encoder-side connector.

With the power off, connect the supply and sensor to the splitter. Assemble the encoder-side connector using the cable and the encoder's pin assignment. Check that the encoder supply, common reference, and signal outputs reach the correct sensor pins before switching on power.

## Configure and Check Encoder Speed (picoScan150) {#configure-and-check-encoder-speed-picoscan150}

1. Connect the encoder signals, reference, and supply. Power the sensor and encoder.
2. Open Sentio Direct at the sensor's configured IP address and sign in as **Service**.
3. Open **Configuration > Inputs and outputs** and enable **Use encoder**.
4. Select the encoder mode and enter the encoder resolution in mm per pulse for your mechanism.
5. Move the encoder and check the displayed counter and speed. Use **Reset counters** to establish a reference when needed.
6. If the readings do not change, check the power supply, common reference, signal levels, pin assignments, and selected mode.

## Add Encoder Data to Measurements {#add-encoder-data-to-measurements}

After configuring the encoder, open **Application > Data output** and choose a measurement format. The picoScan150 timestamps encoder pulses, supports NTP/PTP time synchronization, and can output encoder data in a separate Compact stream or with LMDscandata. Compact associates the encoder data with the corresponding scan frame; LMDscandata includes the enabled encoder fields in the scan telegram. Transport and available settings depend on the sensor and firmware.

<p class="table-caption" markdown>**picoScan150 output formats:** transport and encoder data placement.</p>

| Format | Transport | Encoder data |
| --- | --- | --- |
| Compact | UDP | Separate encoder telegrams; use `frame_number` to associate them with scan frames |
| LMDscandata | CoLa ASCII or CoLa Binary over TCP | Encoder position and speed can be included in the scan telegram |

### picoScan150: Compact {#picoscan150-compact}

1. Select **Compact** under **Measurement data output** and configure the receiver's IP address and scan-data port.
2. Enable **Start/stop data output** for measurement data.
3. Under **Encoder data output**, configure the receiver address and destination port, then enable **Start/stop data output** there as well. The encoder port defaults to `7504`; configure it for your receiver.
4. Receive both streams and match the encoder telegram and scan frame using `frame_number`. See [Compact Format: Encoder](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-4-encoder) and the [picoScan150 sample capture](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/).

### LMDscandata {#lmdscandata}

1. Select **LMDscandata** under **Measurement data output**. Connect a CoLa client to the configured TCP port; CoLa ASCII and Binary default to `2111` and `2112`, respectively. On LRS4000 firmware V1.4.0 and later, use CoLa Binary for event streaming unless CoLa A events are explicitly enabled; see the [LRS4000 release notes](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/release-notes/). Restart the sensor if you change a port.
2. Enable encoder values in the output data format. On the LRS4000, the **Encoder** toggle is in **Output data format**; use the corresponding output-data settings or `LMDscandatacfg` on picoScan150.
3. Send `sEN LMDscandata 1` from the client to start continuous output and inspect the encoder fields. Send `sEN LMDscandata 0` to stop it. See [LMDscandata Format](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/lmdscandata-format/) and the device-specific CoLa listings for [LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-cola-telegrams/) and [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-cola-telegrams/).

## Record a 3D Point Cloud {#record-a-3d-point-cloud}

The device can combine successive 2D scans with encoder motion and save the result as a `.pcd` file. Select **Displacement** for linear motion, such as a moving conveyor or sensor, or **Rotation** for a sensor turning around an axis.

For example, a linear installation could use `2 mm` on the Z-axis and offsets of `-1000`, `0`, and `500 mm` on X, Y, and Z. A rotational installation could use `-0.15°` pitch and offsets of `-90`, `0`, and `-30 mm`. These values are installation-specific, not defaults: measure your own motion per pulse, direction, and sensor-to-axis offsets.

![Conveyor displacement example and picoScan150 encoder recording settings](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-displacement-example.png)
*picoScan150 displacement example: conveyor motion and corresponding recording settings. [Open the full-size image](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-displacement-example.png).*

![Rotation-axis example and picoScan150 encoder recording settings](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-rotation-example.png)
*picoScan150 rotation example: sensor position relative to the encoder axis and corresponding recording settings. [Open the full-size image](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/picoscan150-encoder-rotation-example.png).*

1. Open **Application > 3D scan recording**, enable recording, and choose **Encoder** as the source.
2. Select the movement type and enter the displacement or rotation per encoder pulse on the appropriate axis.
3. Enable **Offset settings** when needed and enter the measured position offsets for your installation.
4. Start recording, move the sensor or target through the measurement area, and stop recording.
5. Wait for saving to complete and download the point cloud. Inspect it in [CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/); a distorted result can indicate an incorrect motion scale, axis, direction, or offset.

For telegrams and REST endpoints, see [3D Scan Recording](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/3d-scan-recording/). For host-side scan processing, see [3D With 2D LiDARs](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/3d-with-2d-lidars/).
