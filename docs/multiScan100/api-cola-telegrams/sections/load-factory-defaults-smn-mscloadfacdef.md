# Load Factory Defaults [sMN mSCloadfacdef]

> multiScan100 API | CoLa Telegrams (CoLa A and CoLa B) › General

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/#load-factory-defaults-smn-mscloadfacdef

CoLa A accepts numeric parameter values as signed decimal (for example `+11`
or `+600`) or hexadecimal (`B` or `258`). Numeric values in device replies
are hexadecimal, regardless of the input format. For example, a readback of
`B` means decimal 11, and `258` means decimal 600. This applies to CoLa A
text values, not the binary encoding used by CoLa B.

This method restores factory settings, including the IP configuration. It
returns `sAN mSCloadfacdef` before the device restarts. The restart interrupts
the connection. See [Factory Reset](https://sickag.github.io/sick_lidar_developer_guide/shared-features/factory-reset/) for
backup and reconnection steps.

Required user level: Service.

**Telegram structure: sMN mSCloadfacdef**

| Telegram part | Description           | Variable | Length | Additional details | Values CoLa A (ASCII)                        | Values CoLa B (Binary)                                                |
| ------------- | --------------------- | -------- | ------ | ------------------ | -------------------------------------------- | --------------------------------------------------------------------- |
| Command type  | Method                | String   | 3      |                    | `sMN`           | `73 4D 4E`                               |
| Command       | Load factory defaults | String   | 13     |                    | `mSCloadfacdef` | `6D 53 43 6C 6F 61 64 66 61 63 64 65 66` |

**Example: sMN mSCloadfacdef**

**CoLa A (ASCII)**

```text
<STX>sMN{SPC}mSCloadfacdef<ETX>
```

```text
sMN mSCloadfacdef
```

```text
02 73 4D 4E 20 6D 53 43 6C 6F 61 64 66 61 63 64 65 66 03
```

**CoLa B (binary)**

```text
02 02 02 02 00 00 00 11 73 4D 4E 20 6D 53 43 6C 6F 61 64 66 61 63 64 65 66 28
```

```text
73 4D 4E 20 6D 53 43 6C 6F 61 64 66 61 63 64 65 66
```

**Telegram structure: sAN mSCloadfacdef**

| Telegram part | Description           | Variable | Length | Additional details | Values CoLa A (ASCII)                        | Values CoLa B (Binary)                                                |
| ------------- | --------------------- | -------- | ------ | ------------------ | -------------------------------------------- | --------------------------------------------------------------------- |
| Command type  | Answer                | String   | 3      |                    | `sAN`           | `73 41 4E`                               |
| Command       | Load factory defaults | String   | 13     |                    | `mSCloadfacdef` | `6D 53 43 6C 6F 61 64 66 61 63 64 65 66` |

**Example: sAN mSCloadfacdef**

**CoLa A (ASCII)**

```text
<STX>sAN{SPC}mSCloadfacdef<ETX>
```

```text
02 73 41 4E 20 6D 53 43 6C 6F 61 64 66 61 63 64 65 66 03
```

**CoLa B (binary)**

```text
02 02 02 02 00 00 00 12 73 41 4E 20 6D 53 43 6C 6F 61 64 66 61 63 64 65 66 20 04
```
