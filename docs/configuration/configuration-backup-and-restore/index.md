# LiDAR Configuration Backup and Restore via GUI and REST

> Back up and restore a complete multiScan100, multiScan200, or picoScan100 configuration file through Sentio Direct or the REST API, with optional passphrase encryption.

Source: https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/

# Backup & Restore {#backup-restore}

Compatible with: multiScan100 multiScan200 picoScan100

A configuration file contains the complete device configuration. Use it to
roll back to a known-good state, replace a device, or copy a validated
configuration to identical sensors.

Use a non-empty passphrase to encrypt the backup. Otherwise, an
unencrypted backup is a plaintext JSON file. Protect the file when you store
or share it.

## In the Web GUI {#in-the-web-gui}

Open the **Device** menu at the top right and select **Download configuration file**. The same menu imports a file.

![Device menu with Download configuration file selected](https://sickag.github.io/sick_lidar_developer_guide/assets/configuration/device-configuration-menu.png)
*Access the configuration backup from the Device menu.*

## REST Endpoints {#rest-endpoints}

See the device-specific [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/), and
picoScan100 ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/)) REST API references.

<p class="table-caption" markdown>**REST Endpoints:** action, method and path, device families, and authentication.</p>

| Action | Method and path | Device families | Authentication |
| --- | --- | --- | --- |
| Create a session token | `POST /api/CreateSessionToken` | multiScan200, picoScan100 | [Challenge-response](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication), Service |
| Create the backup file | `POST /api/CreateParameterBackup` | multiScan100, multiScan200, picoScan100 | Challenge-response, Service |
| Check the create result | `GET /api/CreateParameterBackupResult` | multiScan200, picoScan100 | None |
| Download the file | `GET /api/parameterbackup` | multiScan100, multiScan200, picoScan100 | `X-Session-Token` header where required by firmware |
| Upload a file | `PUT /api/parameterbackup` | multiScan100, multiScan200, picoScan100 | `X-Session-Token` header where required by firmware |
| Apply the uploaded file | `POST /api/RestoreParameterBackup` | multiScan100, multiScan200, picoScan100 | Challenge-response, Service |
| Check the restore result | `GET /api/RestoreParameterBackupResult` | multiScan200, picoScan100 | None |

Use `X-Session-Token` for file transfers on devices that support session
tokens. For `CreateParameterBackup` and `RestoreParameterBackup`, always
include `data.Passphrase` as a string of up to 256 characters. This is separate
from the login password. Send `""` to create or restore an unencrypted backup.
For an encrypted backup, restore with the exact passphrase used to create it.

On multiScan200, `CreateParameterBackup` returns `header.status` `1` (Parsing
Failed) if the request body or `Passphrase` field is missing. An empty string
is not the same as omitting the field. Do not use a passphrase consisting
only of spaces if you plan to restore over CoLa A.

For each `POST` in these workflows, use a fresh
[challenge-response](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication)
in the JSON `header` at Service level. Check `header.status` as well as the
operation result. HTTP `200` alone does not indicate success.

## Download a Configuration {#download-a-configuration}

=== "multiScan200 / picoScan100"

    1. `POST /api/CreateSessionToken` and store `data.token` from the response.
    2. `POST /api/CreateParameterBackup` with `data.Passphrase`. For an
       unencrypted backup, send `"data": { "Passphrase": "" }`. Check that
       `header.status` is `0` before polling for the result.
    3. Poll `GET /api/CreateParameterBackupResult` until `data.Status` is `1`
       (Finished), and check that `data.Result` is `true`.
    4. Download the file with the token:

        ```http
        GET /api/parameterbackup HTTP/1.1
        Host: 192.168.0.1
        X-Session-Token: <token>
        ```

        The response is HTTP `200` with the backup file. Save its contents
        unchanged. On multiScan200, a missing token returns HTTP `403`.

=== "multiScan100"

    1. `POST /api/CreateParameterBackup` with `data.Passphrase` and check
       that `data.Result` is `true`.
    2. `GET /api/parameterbackup` with the file-transfer authentication
       described in the multiScan100 OpenAPI file.

## Restore a Configuration {#restore-a-configuration}

=== "multiScan200 / picoScan100"

    1. `POST /api/CreateSessionToken` and store `data.token`.
    2. Upload the file with the token:

        ```http
        PUT /api/parameterbackup HTTP/1.1
        Host: 192.168.0.1
        X-Session-Token: <token>
        Content-Type: application/octet-stream

        <backup file contents>
        ```

    3. After a successful upload, `POST /api/RestoreParameterBackup` with the
       backup passphrase in `data.Passphrase`. Set `data.Filter` to `0` for a
       standard restore. For example, use this `data` object for an unencrypted
       backup:

        ```json
        { "Passphrase": "", "Filter": 0 }
        ```

    4. Once the restore request returns `header.status` `0`, poll
       `GET /api/RestoreParameterBackupResult` until `data.Status` is `1`
       (Finished). Then check `data.RestoreResult` and
       `data.ParametersFailedToRestore`.

=== "multiScan100"

    1. `PUT /api/parameterbackup` with the file-transfer authentication
       described in the multiScan100 OpenAPI file.
    2. `POST /api/RestoreParameterBackup` with `data.Passphrase`. Check
       `data.RestoreResult` and `data.ParametersFailedToRestore` in the
       response.

Save only after the restore succeeds, the failed-parameter list is empty,
and you have confirmed the device state and key parameters. To save, call
`POST /api/WriteEeprom`. On devices that support
[configuration checksums](https://sickag.github.io/sick_lidar_developer_guide/shared-features/checksums/), compare them
with the expected values.

## Restore Result Codes {#restore-result-codes}

Read `RestoreResult` only after the restore finishes. For example, on
multiScan200 an in-progress restore can report `50` before finishing with
`0`. CoLa A uses hexadecimal for numeric replies: a result field of `32`
is decimal `50`, not a separate success code.

<p class="table-caption" markdown>**Restore results:** common final codes and what they mean.</p>

| Value | Meaning                                                                            |
| ----- | ---------------------------------------------------------------------------------- |
| `0`   | Restore succeeded. Check the failed-parameter list and device state before saving. |
| `1`   | Backup checksum or content check failed.                                           |
| `3`   | Device identification does not match the backup.                                   |
| `6`   | Decryption failed. The passphrase may be wrong or the file may be damaged.         |
| `9`   | Input/output error. A malformed CoLa A passphrase can also produce this result.    |
| `10`  | The device could not read the backup format version.                               |
| `50`  | Component registry error if reported after the restore finishes.                   |

See the device's REST API reference for the full list of codes. An upload can
succeed even if the backup later fails validation. A restore rejected during
validation does not apply the backup. Retry with an unmodified backup made
for the matching device type and use the original passphrase.

## Error Handling {#error-handling}

<p class="table-caption" markdown>**Error Handling:** symptom, cause, and fix.</p>

| Symptom                                        | Cause                              | Fix                                                    |
| ---------------------------------------------- | ---------------------------------- | ------------------------------------------------------ |
| HTTP `403` on `GET`/`PUT /api/parameterbackup` | Missing or invalid session token   | Send a fresh token in `X-Session-Token`.               |
| Backup file not ready                          | Backup creation is still running   | Poll `CreateParameterBackupResult` where supported.    |
| `header.status` `4` or `10`                    | Access denied or invalid challenge | Use Service and fetch a new challenge for the request. |

## Roll Out a Configuration to Many Sensors {#roll-out-a-configuration-to-many-sensors}

Configure and validate one "golden" device, download its configuration file, and restore it on every identical sensor. This also transfers [field evaluation](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/field-evaluation/) groups, which you can then modify over REST. Use the [`LFTchecksum`](https://sickag.github.io/sick_lidar_developer_guide/shared-features/checksums/) to confirm that a restore changed only what you expected. [Firmware Update](https://sickag.github.io/sick_lidar_developer_guide/shared-features/firmware-update/) uses the same session-token pattern.

## Related Articles {#related-articles}

*How to create a device configuration offline and import it.*
*How to import and export configuration with SOPAS ET.*
