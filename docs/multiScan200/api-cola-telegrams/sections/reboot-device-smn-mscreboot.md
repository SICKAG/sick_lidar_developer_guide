# Reboot Device [sMN mSCreboot]

> multiScan200 API | CoLa Telegrams (CoLa A and CoLa B) › General

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/#reboot-device-smn-mscreboot

CoLa A accepts numeric parameter values as signed decimal (for example `+11`
or `+600`) or hexadecimal (`B` or `258`). Numeric values in device replies
are hexadecimal, regardless of the input format. For example, a readback of
`B` means decimal 11, and `258` means decimal 600. This applies to CoLa A
text values, not the binary encoding used by CoLa B.

Save pending parameter changes to persistent storage, then restart the device.
Those changes remain in effect after the restart, even if you did not
explicitly save them first.

To discard unsaved changes and return to the last saved configuration, power
cycle the device instead. If you already saved unwanted changes, [restore a
known-good backup](https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/#restore-a-configuration).
Use `sMN mSCloadappdef` only if you intend to restore application defaults
instead of recovering your previous settings. This can overwrite saved
settings, including field evaluations.

Required user level: Authorized client.

**Telegram structure: sMN mSCreboot**

| Telegram part | Description | Variable | Length | Additional details | Values CoLa A (ASCII) | Values CoLa B (Binary) |
| --- | --- | --- | --- | --- | --- | --- |
| Command type | Method | String | 3 | | `sMN` | `73 4D 4E` |
| Command | Reboot device | String | 9 | | `mSCreboot` | `6D 53 43 72 65 62 6F 6F 74` |

**Example: sMN mSCreboot**

**CoLa A (ASCII)**

```text
<STX>sMN{SPC}mSCreboot<ETX>
```

```text
sMN mSCreboot
```

```text
02 73 4D 4E 20 6D 53 43 72 65 62 6F 6F 74 03
```

**CoLa B (binary)**

```text
02 02 02 02 00 00 00 0D 73 4D 4E 20 6D 53 43 72 65 62 6F 6F 74 2C
```

```text
73 4D 4E 20 6D 53 43 72 65 62 6F 6F 74
```

**Telegram structure: sAN mSCreboot**

| Telegram part | Description | Variable | Length | Additional details | Values CoLa A (ASCII) | Values CoLa B (Binary) |
| --- | --- | --- | --- | --- | --- | --- |
| Command type | Answer | String | 3 | | `sAN` | `73 41 4E` |
| Command | Reboot device | String | 9 | | `mSCreboot` | `6D 53 43 72 65 62 6F 6F 74` |
