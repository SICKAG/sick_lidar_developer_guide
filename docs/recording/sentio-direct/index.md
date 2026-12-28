# Record LiDAR Scenarios with the Sentio Direct Data Recorder

> Record and replay ZIP files in the multiScan200 web interface, understand the ZIP contents and convert them to PCD with Python, or use the separate .sc recorder on LRS4000, multiScan100, and picoScan100.

Source: https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/

# Sentio Direct Recorder | ZIP and .sc {#sentio-direct-recorder-zip-and-sc}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Open **Diagnostics → Data recorder** in Sentio Direct. The workflow depends on
your device:

- **multiScan200:** [Record a ZIP](https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/#multiscan200) in the browser.
  No separate recorder application is needed.
- **LRS4000, multiScan100, and picoScan100:** [Install the separate recorder](https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/#open-the-data-recorder)
  to save and replay `.sc` files.

## multiScan200: Record and Replay a ZIP {#multiscan200}

1. [Log in](https://sickag.github.io/sick_lidar_developer_guide/shared-features/user-levels/) to Sentio Direct. Open
   **Diagnostics → Data recorder → Recording**.
2. Enter a **Filename** without `.zip`. Choose **Field evaluation** to include
   field results or **Measurement data output** for the measurement view.
3. Choose **Short, high frame rate** (1–120 s) or **Long, low frame rate**
   (10–600 s). Set the duration in seconds. The displayed frame rate and file
   size are estimates, not guarantees.
4. In the **Recording** panel, select **Start recording** for the configured
   duration, or select the **camera icon** beside it to take a **snapshot**.
   A snapshot saves one viewer frame as a recording ZIP, not a screenshot.
   Keep the browser tab open and
   connected until the ZIP download finishes. The browser builds the archive
   on the connected computer. The sensor does not store it for later retrieval.
5. To replay, select **Playback → Open playback** and drop or select the
   original ZIP in the playback panel. Select **Switch to Live Data** to return
   to the live view.

![multiScan200 Data recorder showing the Recording tab with Field evaluation and a 10-second duration](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan200/img/sentio-direct-diagnostics-data-recorder.png)
*For this 10-second field evaluation recording, Sentio Direct estimates up to 20 frames/s and about 6 MB.*

![Recording panel with Start recording and the snapshot camera button side by side](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan200/img/sentio-direct-recording-snapshot.png)
*Start recording captures the selected duration; the camera button captures one frame.*

### ZIP Contents {#zip-contents}

The ZIP holds the data shown in the viewer, not the raw sensor output. The
example below is a 10-second **Field evaluation** recording from a multiScan200
with firmware 1.2.0. It contains 179 frame files, one field evaluation file,
and three JSON files.

<p class="table-caption" markdown>**multiScan200 recording ZIP:** file and content.</p>

| File | Content |
| --- | --- |
| `recording-info.json` | Format version, recording name, local start time, duration in ms, frame count, device name and firmware version, and the parameter streams recorded as `frame`, `clear`, and `fields` |
| `timeline.json` | For each stream, the time of every file in ms after the recording start. Entry *n* of `frame` belongs to `frame-n.msgpack` (zero-padded to five digits) |
| `frame-00000.msgpack` … | MessagePack-encoded viewer frames in the Sentio Direct recording ZIP format, not the UDP MessagePack streaming format. The first example stores distance and angle images in separate frames; the newer recording stores them together. Both include `DistanceScalingFactor` and `AmbientLight`. The newer recording also includes `Rssi_1_1_1`, `Properties_1_1_1`, `SlotIndexMap`, and `LayerIndexMap` |
| `fields-00000.msgpack` | Field evaluation results: a `State` for each entry of `EvaluationResultList` (48 in the example) |
| `parameters.json` | Device parameters at recording time, such as identity, firmware, network settings, notifications, and configuration. It includes the IP address, the host name, and the last user name |

Distance and angle frames are interleaved but don't strictly alternate: several
distance frames can follow one angle frame. Use the most recent angle frame for
each distance frame. The distance in mm is the raw value multiplied by
`DistanceScalingFactor`; `0` means no echo. The first azimuth angle belongs to
the leftmost column and the first elevation angle to the top row. A positive
elevation points downward, as in Sentio Direct's 3D view:
x = d·cos(φ)·cos(θ), y = d·cos(φ)·sin(θ), z = −d·sin(φ). See
[Coordinate System](https://sickag.github.io/sick_lidar_developer_guide/shared-features/coordinate-system/).

### Convert a ZIP to PCD Files {#convert-a-zip-to-pcd-files}

Download [recording-to-pcd.py](https://sickag.github.io/sick_lidar_developer_guide/assets/recording/recording-to-pcd.py).
The script writes one binary PCD file for each distance frame and handles
recordings that store distance and angle images in separate frames or
together. Each PCD contains `x`, `y`, and `z` in meters and `ambient_light`.
If the recording provides them, it also contains `rssi`, `properties`,
`slot_index`, and `layer_index`. These values are copied as recorded, not
decoded.

Put the script and the ZIP in one folder, open a terminal there, and run:

```shell
python -m pip install msgpack numpy
python recording-to-pcd.py live-recording.zip pcd
```

The script creates the `pcd` output folder if it does not exist.

Example code: [MIT License](https://opensource.org/license/mit), © 2026 SICK AG. Provided as is, without warranty. Test it before you use it with a machine or in production.

For the first example ZIP, the script writes 91 PCD files with about 30,000
points each. It includes ambient light, but that recording has no RSSI,
properties, or index maps. The newer example writes 200 PCD files and includes
those additional channels. Open the files in
[CloudCompare](https://sickag.github.io/sick_lidar_developer_guide/visualization/cloudcompare/) or Open3D. Channel values are
preserved as recorded; consult the device documentation before interpreting
their encoded values.

## LRS4000, multiScan100, and picoScan100: Record and Replay .sc Files {#open-the-data-recorder}

In **Diagnostics → Data recorder**, install the separate recorder application:

1. Download the data recorder installation file from Sentio Direct.
2. Unzip the downloaded ZIP file and start the recorder application.
3. In the Connection Wizard, connect the recorder to the device. The
   recorder interface opens in a new window.
4. Use the recorder application to capture the measurement scenario and save
   the `.sc` recording for later use.

The recorder runs on Windows and Linux. To replay a recording, connect the
recorder to the device and open the `.sc` file; the device plays back the
recorded data internally.

![Sentio Direct Diagnostics Data recorder page](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/img/sentio-direct-diagnosis-recording.png)
*The picoScan100 Sentio Direct Data recorder page links to the separate recorder application.*

<p class="caption">picoScan100 example: Record and replay a measurement scenario as an `.sc` file with Sentio Direct. Menu labels and recorder availability may differ by software version.</p>

## When to Use It {#when-to-use-it}

- Capture a real scene during operation to investigate an intermittent issue.
- Replay a captured measurement scenario to compare processing results across
  application changes, rather than returning to the installation site.
- Share a recording with colleagues or SICK support for reproducible analysis.

Recordings capture a particular measurement scenario, not an entire device
configuration or raw Ethernet traffic. Save the relevant configuration and
firmware details separately when comparing behavior after changes. For a
complete device configuration, use [Backup & Restore](https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/);
for raw network traffic, use [Wireshark | pcap](https://sickag.github.io/sick_lidar_developer_guide/recording/wireshark-pcap/).

This is the **Sentio Direct** Data recorder workflow, not the separate legacy
SOPAS ET Excel/CSV recording workflow. The
available features depend on the device and firmware version. Recordings may
contain personal data. Review the privacy notice before capturing or sharing them.
