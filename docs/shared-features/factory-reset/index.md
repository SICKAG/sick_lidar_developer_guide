# Factory Reset and Application Reset

> Compare factory reset and application reset on SICK LiDAR sensors, including their parameter scope, REST and CoLa methods, and recovery precautions.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/factory-reset/

# Factory Reset {#factory-reset}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Use a factory reset to restore default device parameters. An application
reset keeps the IP configuration but can reset other interface settings.
Both operations can erase saved settings.

## Choose the Reset Scope {#choose-the-reset-scope}

<p class="table-caption" markdown>**Reset options:** effect on settings and the corresponding Sentio Direct menu entries.</p>

| Action | Effect | Sentio Direct menu entry |
| --- | --- | --- |
| Factory reset | Restores default parameters, including communication settings, and restarts the device. | **Reset to factory settings** |
| Application reset | Clears saved field evaluations, restores defaults for affected settings, and restarts the device. Keeps the IP configuration. | **Reset and maintain communication interfaces** |

The factory reset interrupts active connections. Wait for the device to finish
restarting, then reconnect at the default IP address `192.168.0.1`. If needed,
adjust the computer's network settings to reach that address. If CoLa A/B is
disabled after the reset, use Sentio Direct or REST to reconnect.

An application reset has the following effects:

- **Keeps:** IP addressing mode, configured IP address, subnet mask, and
  gateway.
- **Clears:** The complete saved field-evaluation configuration, including
  fields, evaluation cases, and group assignments.
- **Restores defaults:** Device name, echo filter, I/O port configuration,
  CoLa1 enable setting, ROS 2 domain ID, and output geometry, where available.

The restart interrupts active connections. On multiScan200, the reset
disables CoLa1 (CoLa A/B), so it is not available when the device comes back
online. Use Sentio Direct or REST to reconnect. On other devices, check
whether CoLa1 is enabled before trying to reconnect over CoLa A/B.

## Before You Reset {#before-you-reset}

1. Download a [configuration backup](https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/)
   and keep any required passphrase safe.
2. Record the current IP configuration and check the device's default address
   so that you can reconnect after a factory reset. If you use CoLa1, make
   sure you can also access the device through Sentio Direct or REST.
3. Ensure that resetting the configuration will not disrupt production or a
   safety-related process.

## Perform a Reset {#perform-a-reset}

### Device Web Interface {#device-web-interface}

Log in at the **Service** user level. Open the three-dot menu, select
**Device**, choose the required reset option, and confirm it. Menu labels and
availability can vary with firmware.

![Sentio Direct Device submenu with the Reset to factory settings and Reset and maintain communication interfaces options](https://sickag.github.io/sick_lidar_developer_guide/assets/shared-features/factory-reset-sentio-direct-menu.png)
*Sentio Direct Device menu showing the factory reset and application reset options.*

### REST API or CoLa A/B {#rest-api-or-cola-ab}

<p class="table-caption" markdown>**Reset methods:** authenticated REST calls and CoLa method telegrams.</p>

| Action | REST method | CoLa A/B method |
| --- | --- | --- |
| Factory reset | `POST /api/LoadFactoryDefaults` | `sMN mSCloadfacdef` |
| Application reset | `POST /api/LoadApplicationDefaults` | `sMN mSCloadappdef` |

Log in at the Service user level to perform a factory reset. Authorized client
is not sufficient. Over CoLa A/B, the device replies with `sAN mSCloadfacdef`
before restarting. This reply does not mean the device is ready to reconnect.

Choose one method, not both in sequence. Follow the
[REST authentication guide](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/) and the device's
REST reference for [LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-rest-openapi/),
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/), or
[picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/).
For CoLa access levels and framing, see the
[LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-cola-telegrams/),
[multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/),
[multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-cola-telegrams/), or
[picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-cola-telegrams/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-cola-telegrams/) telegram listings.

A reset changes parameters, not firmware. A power cycle restarts the device
without restoring defaults and discards unsaved changes. On multiScan100,
multiScan200, and picoScan100, `RebootDevice` (CoLa: `sMN mSCreboot`) saves
pending changes before restarting. See
[Reading vs. Writing](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#reading-vs-writing).
