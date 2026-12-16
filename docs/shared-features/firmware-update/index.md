# Firmware Update for SICK LiDAR Sensors via GUI or REST API

> Update SICK LiDAR firmware through a supported web interface, SOPAS ET, Sentio Creator, or the REST API, depending on the product family.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/firmware-update/

# Firmware Update {#firmware-update}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Update the firmware to get fixes and new functions. The available methods
depend on the device:

- LRS4000: Sentio Creator or SOPAS ET.
- multiScan100, multiScan200, and picoScan100: Sentio Direct, Sentio Creator,
  SOPAS ET, or the REST API.

## Where to Get the Package {#where-to-get-the-package}

Download the package that matches your device and target version from its
product page under *Downloads* / *Software*:
[picoScan100](https://www.sick.com/ag/en/search?text=picoScan100),
[multiScan100](https://www.sick.com/ag/en/search?text=multiScan100),
[multiScan200](https://www.sick.com/ag/en/search?text=multiScan200), or
[LRS4000](https://www.sick.com/ag/en/search?text=LRS4000).

[Sentio Creator](https://sickag.github.io/sick_lidar_developer_guide/visualization/sentio-creator/) can also provide firmware packages.

For multiScan200, use the `.swp` image provided for the update. For other
devices, follow the release notes for the matching package and update tool.

Read the release notes for your device before you update:
[LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/release-notes/),
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/release-notes/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/release-notes/), or
[picoScan100](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/release-notes/).

## Web GUI {#web-gui}

Open the device's firmware page in Sentio Direct and follow the update workflow.

![Firmware update in the Web GUI](https://sickag.github.io/sick_lidar_developer_guide/assets/shared-features/firmware-update-webgui.png)
*Firmware update in the Web GUI.*

## SOPAS ET {#sopas-et}

1. Extract the package from the download archive if needed. Connect the sensor
   over Ethernet and keep the power supply stable during the update.
2. Find the sensor in SOPAS ET, add it to the project, and save the parameter
   file (`.sopas`) as a precaution.
3. Open the device settings, choose **Download firmware**, select the package
   specified for SOPAS ET in the device's release notes, and log in at the
   **Service** user level when prompted.
4. Wait until the device has rebooted and its LED is green. Check the firmware
   version; reinstall the device driver if SOPAS ET asks for it.
5. Check that the device works as expected. If its state is unclear, load the
   factory defaults at the Service user level and then load the saved parameter
   file.

## Sentio Creator {#sentio-creator}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Use Sentio Creator to discover the device, select the firmware version, and install the update.

![Firmware update in Sentio Creator](https://sickag.github.io/sick_lidar_developer_guide/assets/shared-features/firmware-update-sentio-creator.png)
*Firmware update in Sentio Creator.*

## Headless via the REST API {#headless-via-the-rest-api}

Compatible with: multiScan100 multiScan200 picoScan100

Device-specific endpoints: [multiScan100 REST API](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/),
[multiScan200 REST API](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/), and
picoScan100 REST API ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/)).

Before starting, [back up the configuration](https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/).
Follow the steps below in order and keep power connected until the update
and automatic restart are complete.

### Get a Session Token {#get-a-session-token}

multiScan200 and picoScan100 use `POST /api/CreateSessionToken` at Service
level with [challenge-response](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication).
This endpoint also accepts HTTP Basic authentication, which is convenient in scripts:

```http
POST /api/CreateSessionToken
Authorization: Basic <base64(Service:<password>)>
Content-Type: application/json

{}
```

Basic authentication sends the password only Base64-encoded. Use it only over HTTPS or on an isolated network.

The response contains the session token:

```json
{ "header": { "status": 0 }, "data": { "token": "eyJhbGci..." } }
```

The multiScan100 REST interface documents `/update`, `RunFirmwareUpdate`, and
`UpdateState`, but not `CreateSessionToken`. Use the authentication flow from
the release notes or the OpenAPI file for the installed firmware.

### Upload the Package {#upload-the-package}

Send `PUT /api/update` with the firmware file as the binary request body.
On multiScan200, upload the `.swp` image. On multiScan200 and picoScan100,
send the session token in `X-Session-Token`, not as Basic authentication.

```http
PUT /api/update
X-Session-Token: <token>
Content-Type: application/octet-stream

<binary firmware file content>
```

HTTP `200` confirms receipt, not that the package is valid or installed.
Start the update only after the upload succeeds.

### Start the Update {#start-the-update}

Call `RunFirmwareUpdate` once after the upload. For REST, use
`POST /api/RunFirmwareUpdate` with a fresh Service
[challenge-response](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication)
for `POST:RunFirmwareUpdate`. Basic authentication and the session token do
not authorize this call.

```json
{
  "header": {
    "nonce": "...",
    "opaque": "...",
    "realm": "...",
    "user": "Service",
    "response": "<computed hash>"
  }
}
```

Check that `header.status` is `0`. On multiScan200, if
[CoLa A/B is enabled](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/graphical-user-interface/#cybersecurity),
you can instead log in at Service level over CoLa and send
`sMN RunFirmwareUpdate`. In CoLa A, the reply is `sAN RunFirmwareUpdate 0`.
Both calls start the update asynchronously. Neither reply confirms that
installation has finished.

### Poll the Update State {#poll-the-update-state}

Poll `GET /api/UpdateState` at a regular interval, for example every 5 seconds.
On Finished (`2`), wait for the device to restart. If the connection drops
during the restart, wait for the device to come back online. On Error (`3`),
investigate before retrying.

```http
GET /api/UpdateState
```

Example response:

```json
{ "data": { "UpdateState": 1 } }
```

For example, on multiScan200 the device may take about 140–155 seconds to
come back online after the start command. This excludes the upload and is
not a timeout.

### Verify the New Version {#verify-the-new-version}

After the device is back online, read its identity:

```http
GET /api/DeviceIdent
```

Compare `data.DeviceIdent.Version` with the expected version. If you also
read `GET /api/FirmwareVersion`, allow for differences in version formatting.

## UpdateState Values {#updatestate-values}

<p class="table-caption" markdown>**UpdateState Values:** value, state, and meaning.</p>

| Value | State    | Meaning                                                                                |
| ----- | -------- | -------------------------------------------------------------------------------------- |
| 0     | Initial  | No update in progress. Package may be uploaded but flashing hasn't started.            |
| 1     | Started  | Flashing in progress. Do not power-cycle the device.                                   |
| 2     | Finished | Flash complete; the device reboots automatically.                                      |
| 3     | Error    | Update failed. Check package compatibility and retry. Do not power-cycle immediately.  |

## Error Handling {#error-handling}

- On multiScan200, `PUT /api/update` returns HTTP `401` for an invalid
  session token. Create a fresh token and resend it in `X-Session-Token`.
- If the REST `RunFirmwareUpdate` returns `header.status` `4` (Access Denied)
  or `10` (Invalid Challenge), check that the Service user level is enabled
  and use a fresh challenge-response for `POST:RunFirmwareUpdate`.
- If `UpdateState` is `3` (Error), confirm that the package and update path
  match the device before retrying. Do not power-cycle the device while it
  is updating or restarting.

On multiScan200 and picoScan100, subscribe to the [`UpdateState` WebSocket event](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/websocket-events/) instead of polling to get progress pushes during the flash. On multiScan200 and picoScan100, verify integrity after the update with the [`LFTchecksum`](https://sickag.github.io/sick_lidar_developer_guide/shared-features/checksums/): a firmware change updates `MD5LinuxRoot` and `MD5App` but leaves `MD5Parameters` and `MD5Calibration` untouched.

## Related Articles {#related-articles}

*How to perform a firmware update via HTTP.*
*How to perform a firmware update with Sentio Direct.*
*How to perform a firmware update with SOPAS ET.*
