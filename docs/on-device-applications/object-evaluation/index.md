# LiDAR Object Evaluation with multiScan100

> Configure multiScan100 object evaluation using tracked object properties, spatial regions, motion criteria, and REST result states.

Source: https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/object-evaluation/

# Object Evaluation {#object-evaluation}

Compatible with: multiScan100

**Object Evaluation** combines 3D object tracking with configurable criteria.
The tracker estimates each object's track ID, horizontal and vertical size,
speed, direction of movement, and age. An evaluation checks those properties
within a configured region and reports whether its criteria are met. This lets
an application respond to relevant movement without processing every scan
point on a host.

![Sentio Direct Object Evaluation view with tracked objects and their properties](https://sickag.github.io/sick_lidar_developer_guide/assets/multiScan100/img/firmware-250-object-evaluation-light.png)
*The multiScan100 3D view displays tracked-object IDs, dimensions, speed, direction of movement, and age alongside the configured evaluation regions.*

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-tracking.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-tracking.webp" width="800" height="450" alt="Object Tracking animation, 2D scan plane and 3D point cloud: each tracked object gets a box, an ID and an arrow for its direction of movement" loading="lazy"></picture>
  *Each tracked object gets a box, an ID and an arrow for its direction of movement. The stationary pallets have no arrow.*
</div>

Object Evaluation is available from multiScan100 firmware 2.5.0 and requires
the **3D Object Detection Advanced** package. Check the device variant,
firmware, and installed license before commissioning. See the
[firmware 2.5.0 release notes](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/release-notes/#firmware-250)
and [multiScan100 license list](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/licenses/).

Object Evaluation filters tracked objects by measurable properties; it does
not return semantic object-class labels. Validate any application decision
against the real objects and operating conditions.

## How an Evaluation Works {#how-an-evaluation-works}

Object tracking estimates object properties over successive scans. An
evaluation then applies its spatial region and criteria to those tracks. The
result is a state for each configured evaluation, not a class label for each
object.

<p class="table-caption" markdown>**Object Evaluation criteria:** region and track properties used to determine whether an evaluation is infringed.</p>

| Criterion | How it affects the evaluation |
| --- | --- |
| Region of interest | A polygon in the scan plane, with lower and upper Z limits, defines where objects are evaluated. |
| Object size | Minimum horizontal and vertical sizes can be set. An optional maximum-size filter rejects objects that exceed the configured maximum dimensions. |
| Motion state | `ALL` accepts moving and stationary tracks; `MOVING` or `STATIONARY` restricts the evaluation to that motion state. |
| Speed | An optional minimum and maximum speed range filters tracks. |
| Direction | An optional direction filter uses a configured direction and uncertainty range. |
| Object age | A minimum age can exclude tracks until they have been observed long enough. |
| Hidden time | A maximum hidden time controls how long a temporarily unobserved track can remain part of the evaluation. |

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-criteria.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-criteria.webp" width="800" height="450" alt="Criteria animation, 2D scan plane and 3D point cloud: one criterion per step: objects outside the region, too small, stationary, too fast or moving in the wrong direction turn gray" loading="lazy"></picture>
  *One criterion per step: objects outside the region, too small, stationary, too fast or moving in the wrong direction turn gray. Only the person walking towards the sensor still qualifies. The order of the steps is for explanation only.*
</div>

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-direction.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-direction.webp" width="800" height="450" alt="Object evaluation animation: a person walks through the region towards the sensor and infringes the evaluation, then walks back and does not" loading="lazy"></picture>
  *The dashed arrow and wedge show the configured direction and its uncertainty. Walking towards the sensor, the person infringes the evaluation. Walking back through the same region, the person moves in the wrong direction and the evaluation stays free.*
</div>

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-speed.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-speed.webp" width="800" height="450" alt="Object evaluation animation: two people of the same size: one walks slowly through the region without infringing it, the other runs through fast and infringes it" loading="lazy"></picture>
  *The scale in the footer shows the configured speed range (dashed) and the speed of each moving track. Both people are the same size, so only the speed decides: the walking person is too slow and stays gray; the running person is within the range and infringes the evaluation.*
</div>

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-age.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/on-device-applications/object-evaluation/object-age.webp" width="800" height="450" alt="Age and Hidden Time animation, 2D scan plane and 3D point cloud: the new track is dashed until it reaches the minimum age; then the field is infringed" loading="lazy"></picture>
  *The new track is dashed until it reaches the minimum age; then the field is infringed. Behind the pillar the person has no points, but the hidden track keeps its ID and the result.*
</div>

To track people, mount the sensor at about chest height. The animations show the sensor at that height.

Use Sentio Direct for the displayed units and the
[multiScan100 REST API reference](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/) for
numeric constraints and enum values. The REST configuration uses
`EvaluationId` to associate a contour and criteria with an evaluation.

## Configure and Validate {#configure-and-validate}

1. Confirm that the sensor has firmware 2.5.0 or later and the **3D Object
   Detection Advanced** package.
2. In **Configuration > Basic settings**, turn off interlaced mode. Object
   evaluation is unavailable in interlaced mode; the sensor reports
   [error 211](https://sickag.github.io/sick_lidar_developer_guide/troubleshooting/error-codes/).
3. Open the **Object Evaluation** application in Sentio Direct. Define the region
   of interest and choose the motion, size, speed, direction, and age criteria
   that match the application.
4. Activate the configured evaluation group. A group can be activated or
   deactivated through the REST API as well as the device interface.
5. Test representative objects and movements in the intended region. Confirm
   that qualifying tracks produce the expected result and that excluded tracks
   do not.
6. Monitor the application, group, configuration, and evaluation states
   described below.

## Read and Interpret Results {#read-and-interpret-results}

Use these read-only REST endpoints to check whether the application is
available, the group is active, and the evaluation result matches the scene.

<p class="table-caption" markdown>**Object Evaluation status endpoints:** REST path and returned status.</p>

| REST endpoint | Meaning |
| --- | --- |
| `GET /api/ObjectEvaluationApplicationState` | Application state: `0` DEACTIVATED, `1` ACTIVE, `2` CONFIGURING, or `3` ERROR. |
| `GET /api/ObjectEvaluationGroupState` | Activation state for configured groups: `0` NOT_CONFIGURED, `1` ACTIVE, or `2` INACTIVE. |
| `GET /api/ObjectEvaluationResult` | Results for configured evaluations. `EvaluationResultList` contains one state per evaluation. |
| `GET /api/ObjectEvaluationConfigState` | Reports whether active beam and evaluation limits are `0` OK, `1` WARNING, or `2` EXCEEDED. |

Each state in `EvaluationResultList` has a distinct meaning:

<p class="table-caption" markdown>**Evaluation result states:** numeric value and interpretation.</p>

| Value | State | Meaning |
| ---: | --- | --- |
| `0` | `NOT_CONFIGURED` | No evaluation is configured for this entry. |
| `1` | `INACTIVE` | The evaluation is configured but not active. |
| `2` | `FREE` | No qualifying object infringes the evaluation. |
| `3` | `DETECTING_INFRINGED` | The sensor is confirming an infringement. |
| `4` | `INFRINGED` | A qualifying object infringes the evaluation. |
| `5` | `DETECTING_FREE` | The sensor is confirming that the infringement has cleared. |

Treat `DETECTING_INFRINGED` and `DETECTING_FREE` as transitional states, not
stable results. The application state, group state, configuration state, and per-evaluation
result are separate. Check the relevant status endpoints when diagnosing an
unexpected output.

## Configure Through REST {#configure-through-rest}

The REST API provides operations to get and set each evaluation's contour and
criteria, and to activate or deactivate a group. The get/set contour and
configuration operations require at least the **Authorized Client** user
level. Review the request schemas and error codes in the
[multiScan100 REST API reference](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/) before
writing configuration.

<p class="table-caption" markdown>**Object Evaluation configuration operations:** REST method and purpose.</p>

| REST operation | Purpose |
| --- | --- |
| `POST /api/GetObjectEvaluationContour` | Read an evaluation's polygon and lower/upper Z limits. |
| `POST /api/SetObjectEvaluationContour` | Set an evaluation's polygon and lower/upper Z limits. |
| `POST /api/GetObjectEvaluationConfiguration` | Read an evaluation's name and criteria. |
| `POST /api/SetObjectEvaluationConfiguration` | Set an evaluation's name and criteria. |
| `POST /api/ActivateObjectEvaluationGroup` | Activate or deactivate an evaluation group. |

The `Get...` operations above use HTTP `POST` with an evaluation ID in the
request body. Do not confuse them with the read-only `GET` status endpoints.
After changing settings, read them back and verify the live result in Sentio Direct.

## Configure Through CoLa {#configure-through-cola}

The same status variables and operations are available as CoLa telegrams, for
example for a PLC. See the
[Object Evaluation telegrams](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/#object-evaluation)
in the multiScan100 CoLa telegram listing for the structures and copyable
CoLa A and CoLa B examples.

`ActivateObjectEvaluationGroup` switches only groups with the activation type
Telegram. For a group with the activation type Always, the device confirms
the request, but the group stays active. Read `ObjectEvaluationGroupState`
to confirm the change. Changes made through CoLa or REST are lost on restart
unless you save them permanently.
