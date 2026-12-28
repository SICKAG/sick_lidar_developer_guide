# Write ROS Namespace [sWN rosNamespace]

> multiScan200 API | CoLa Telegrams (CoLa A and CoLa B) › Measurement Data Output

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/#write-ros-namespace-swn-rosnamespace

Set the namespace for Native ROS 2 data topics. A non-empty namespace must start with `/`, for example `/rear_lidar`. Send length `0` for no namespace.

The change takes effect at runtime without a restart. For example, `/cloud/all_points` becomes `/rear_lidar/cloud/all_points`. The `/tf` topic keeps its name.

Required user level: Authorized client.

**Telegram structure: sWN rosNamespace**

| Telegram part | Description | Variable | Length | Additional details | Values CoLa A (ASCII) | Values CoLa B (Binary) |
| --- | --- | --- | --- | --- | --- | --- |
| Command type | Write | String | 3 | | `sWN` | `73 57 4E` |
| Command | Sets the namespace of the published topics | String | 12 | | `rosNamespace` | `72 6F 73 4E 61 6D 65 73 70 61 63 65` |
| Namespace length | Number of characters of namespace | Uint_16 | 2 | 0 … 64 | `B` | `00 0B` |
| Namespace | Namespace for data topics; starts with `/` if non-empty | String | Length | Maximum 64 characters | `/rear_lidar` | `2F 72 65 61 72 5F 6C 69 64 61 72` |

**Example: sWN rosNamespace - Namespace is "/rear_lidar"**

**CoLa A (ASCII)**

```text
<STX>sWN{SPC}rosNamespace{SPC}B{SPC}/rear_lidar<ETX>
```

```text
sWN rosNamespace B /rear_lidar
```

```text
02 73 57 4E 20 72 6F 73 4E 61 6D 65 73 70 61 63 65 20 42 20 2F 72 65 61 72 5F 6C 69 64 61 72 03
```

**CoLa B (binary)**

```text
02 02 02 02 00 00 00 1E 73 57 4E 20 72 6F 73 4E 61 6D 65 73 70 61 63 65 20 00 0B 2F 72 65 61 72 5F 6C 69 64 61 72 4A
```

```text
73 57 4E 20 72 6F 73 4E 61 6D 65 73 70 61 63 65 20 00 0B 2F 72 65 61 72 5F 6C 69 64 61 72
```

**Telegram structure: sWA rosNamespace**

| Telegram part | Description | Variable | Length | Additional details | Values CoLa A (ASCII) | Values CoLa B (Binary) |
| --- | --- | --- | --- | --- | --- | --- |
| Command type | Answer | String | 3 | | `sWA` | `73 57 41` |
| Command | Sets the namespace of the published topics | String | 12 | | `rosNamespace` | `72 6F 73 4E 61 6D 65 73 70 61 63 65` |

**Example: sWA rosNamespace**

**CoLa A (ASCII)**

```text
<STX>sWA{SPC}rosNamespace<ETX>
```

```text
02 73 57 41 20 72 6F 73 4E 61 6D 65 73 70 61 63 65 03
```

**CoLa B (binary)**

```text
02 02 02 02 00 00 00 11 73 57 41 20 72 6F 73 4E 61 6D 65 73 70 61 63 65 20 48
```
