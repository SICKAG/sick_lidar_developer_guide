# LiDAR Coordinate System: Axes, Angles, and Mounting Pose

> Understand the sensor coordinate system of SICK LiDAR sensors: axis directions, azimuth and elevation, XYZ conversion, ROS frames, and roll, pitch, and yaw.

Source: https://sickag.github.io/sick_lidar_developer_guide/shared-features/coordinate-system/

# Coordinate System {#coordinate-system}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

The sensor outputs measurement data in its own sensor coordinate system. This
page explains the axes, the beam angles, how to convert a measurement to x, y,
and z, and how to describe the mounting pose with roll, pitch, and yaw. The
[Mounting Simulator](https://sickag.github.io/sick_lidar_developer_guide/simulation/mounting-simulator/) uses the same
convention.

<noscript>The interactive explainer requires JavaScript. The Axes table shows the coordinate directions.</noscript>
<div class="calculator rpy-explainer" data-rpy-explainer data-rpy-model="../../assets/shared-features/multiscan270-housing.glb" hidden>
<svg class="rpy-explainer__view" viewBox="0 0 320 240" role="img" aria-label="multiScan270 with its x, y, and z axes, rotated by the roll, pitch, and yaw angles set below"></svg>
<div class="calculator__form rpy-explainer__controls">
<div class="calculator__input-row"><label for="rpy-roll">Roll (about x)</label><input id="rpy-roll" data-rpy="roll" type="range" min="-180" max="180" step="1" value="0"><output for="rpy-roll" data-rpy-value="roll">0°</output></div>
<div class="calculator__input-row"><label for="rpy-pitch">Pitch (about y)</label><input id="rpy-pitch" data-rpy="pitch" type="range" min="-90" max="90" step="1" value="0"><output for="rpy-pitch" data-rpy-value="pitch">0°</output></div>
<p class="calculator__status" data-state="warning" data-rpy-gimbal-lock role="status" aria-live="polite" hidden>Gimbal lock at pitch ±90°: roll and yaw are coupled. The orientation remains defined, but these Euler angles no longer represent three independent rotations.</p>
<div class="calculator__input-row"><label for="rpy-yaw">Yaw (about z)</label><input id="rpy-yaw" data-rpy="yaw" type="range" min="-180" max="180" step="1" value="0"><output for="rpy-yaw" data-rpy-value="yaw">0°</output></div>
<p class="rpy-explainer__result">Front (+x) in world coordinates: <span data-rpy-forward aria-live="polite">(1.000, 0.000, 0.000)</span></p>
<button class="mounting-viewer__button" type="button" data-rpy-reset>Reset</button>
</div>
</div>
<p class="caption rpy-explainer__caption">multiScan270 roll, pitch, and yaw, shown with SICK's CAD model. The red x axis marks the front (+x); R = Rz(yaw) · Ry(pitch) · Rx(roll).</p>

## Axes {#axes}

The sensor coordinate system is right-handed and based on DIN 70000 (DIN ISO
8855). The axes point in these directions:

<p class="table-caption" markdown>**Axes:** axis, direction, and rotation about it.</p>

| Axis | Direction | Rotation about the axis |
| --- | --- | --- |
| x | Main viewing direction of the sensor (forward, 0° azimuth) | Roll |
| y | Perpendicular to x in the scan plane (the 0° plane); y values increase counterclockwise seen from above, so y points to the left | Pitch |
| z | Perpendicular to the x-y plane, towards the top of the device | Yaw |

Distances and field coordinates use this system too. For example, field
evaluation contours are in millimeters with `x` forward and `y` to the side
([Field Evaluation](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/field-evaluation/#configure-over-the-api)).

<div class="device-scope" data-device-scope="multiScan200" markdown="1">

On the multiScan200, measurement data is always output in the device
coordinate system. Mounting settings describe the sensor pose in the world
coordinate system; without them, both systems are identical. The IMU sits at
X = −17 mm and Y = +23.5 mm relative to the optical origin. Apply this offset
when you fuse IMU data with the point cloud
([multiScan200 Sentio Direct Walkthrough](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/graphical-user-interface/)).

</div>

## Angles {#angles}

Each measurement has a distance `d`, an azimuth `theta`, and an elevation
`phi`:

<p class="table-caption" markdown>**Angles:** angle, definition, and range.</p>

| Angle | Definition | Range |
| --- | --- | --- |
| Azimuth `theta` | Horizontal angle in the x-y plane, measured from +x towards +y. 0° is the main viewing direction. | picoScan150: −138° to +138°; multiScan100 and multiScan200: −180° to +180° ([Angle Range Filter](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#angle-range-filter)); LRS4000: up to 360°, depending on the settings |
| Elevation `phi` | Vertical angle of the beam, positive below the x-y plane. A beam that points upwards has a negative `phi`. Each layer of a multi-layer sensor has its own elevation angle. | Depends on the layer; see the device overview of the [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/) or [multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/) |

The LRS4000 and the picoScan100 scan one plane, the x-y plane of the sensor
coordinate system. In MSGPACK, the layer index starts at 1 and increases with
decreasing elevation angle ([MSGPACK Format](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/msgpack-format/)).
Do not confuse the beam angles with roll, pitch, and yaw: those describe the
orientation of the sensor, not the direction of a beam.

## From Distance and Angles to XYZ {#cartesian-coordinates}

Convert each beam to a Cartesian point with its elevation `phi`, azimuth
`theta`, and distance `d`. The result has the unit of `d`:

```txt
x = d · cos(phi) · cos(theta)
y = d · cos(phi) · sin(theta)
z = −d · sin(phi)
```

The minus sign follows from the sign of `phi`: beams with a positive `phi`
point below the x-y plane. The same conversion applies to Compact type 1,
Compact type 6, and MSGPACK data.

The [Compact Format](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-1-scan-data) page
shows how to read `theta`, `phi`, and the distance from a telegram. The
[MSGPACK Format](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/msgpack-format/) sends the angles in
radians (`ChannelTheta`, `ChannelPhi`). This conversion gives points in the
sensor coordinate system; it does not transform them into a world coordinate
system.

## ROS Frames {#ros-frames}

The sensor axes match the ROS convention for body frames
([REP 103](https://www.ros.org/reps/rep-0103.html)): x forward, y left, z up,
right-handed. On devices with
[Native ROS 2](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#native-ros-2), the
sensor publishes the point cloud in the frame set with `rosFrameId` and
publishes the mounting position (`SensorPosition`) as a transform to the
parent frame `rosParentFrameId`, for example `world`, on `/tf`. See
[Frame and Position Parameters](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#frame-and-position-parameters).
In RViz2, set **Fixed Frame** to `world` or to the frame configured on the
device ([ROS 2 rviz](https://sickag.github.io/sick_lidar_developer_guide/visualization/rviz2/)).

## Mounting Pose: Roll, Pitch, and Yaw {#mounting-pose}

The mounting pose is the position (x, y, z) and the orientation of the sensor
in the world coordinate system. This guide describes the orientation with this
convention:

<p class="table-caption" markdown>**Mounting Pose:** rule and convention.</p>

| Rule | Convention |
| --- | --- |
| Axes | Roll about x, pitch about y, yaw about z |
| Unit | Degrees |
| Sign | Right-hand rule: a positive angle turns counterclockwise when you look from the positive end of the axis towards the origin |
| Order | First roll, then pitch, then yaw, each about the fixed world axes: R = Rz(yaw) · Ry(pitch) · Rx(roll) |
| Effect of a positive angle | Roll lifts the left side (+y) of the sensor; pitch tilts the front (+x) down; yaw turns the front to the left |

This Euler-angle convention has a singularity called **gimbal lock** at pitch
+90° or −90°. At either angle, roll and yaw become coupled: the 3D orientation
is still defined, but roll and yaw no longer describe independent rotations.
The slider shows a warning at these endpoints. For calculations that compose
or interpolate orientations, use quaternions rather than manipulating Euler
angles; converting a quaternion back to roll, pitch, and yaw still has this
singularity.

The Mounting Simulator uses the same convention. Positive pitch lowers the
front.

The device stores its mounting position in `SensorPosition`: x, y, and z in
mm, and yaw, pitch, and roll in 1/10000° (for example
[multiScan100 CoLa telegrams](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-cola-telegrams/#mounting-position)).
The IMU data uses the same axes: roll, pitch, and yaw in the IMU data are
rotations about x, y, and z
([Compact Format, IMU](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/compact-format/#type-2-imu)).
