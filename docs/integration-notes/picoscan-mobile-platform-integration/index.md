# Mobile Platform Integration

> Plan, install, test, and maintain a picoScan150 on a mobile platform, including mounting, environmental influences, power, and networking.

Source: https://sickag.github.io/sick_lidar_developer_guide/integration-notes/picoscan-mobile-platform-integration/

# Mobile Platform Integration {#mobile-platform-integration}

Compatible with: picoScan100

Use this guide to integrate a picoScan150 into a mobile platform, such as an
autonomous mobile robot (AMR), a logistics vehicle, or a cleaning robot.
The device can support navigation, collision avoidance, protrusion monitoring,
pallet-pocket or step detection, volume measurement, and picking control.
An inclined mounting position can be useful for some of these tasks.
The picoScan150 must not be used as a safety component for machinery.

The recommendations and numerical values on this page apply to picoScan150.
The picoScan100 family also includes picoScan120; its variant-specific
applicability has not been established here.

The integration phases used below are testing in the intended environment,
design-in of the device into the platform, production and series installation,
and lifecycle operation and maintenance. Some topics apply in several phases.

## Testing and Measurement {#testing-and-measurement}

### Targets and Object Size {#targets-and-object-size}

Phases: Testing, Lifecycle.

Test the actual targets at the distances, orientations, and environmental
conditions expected in the application. Detectability depends on target size
and reflectance as well as the selected scan profile. Use the
[minimum object size calculator](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/field-evaluation/#minimum-object-size)
to estimate detection range, then validate the result with a physical sensor and
the actual targets.

### Alignment and Scan Plane {#alignment-and-scan-plane}

Phases: Testing, Design-in.

An alignment aid such as SICK part [2101720](https://www.sick.com/2101720)
can help position the laser plane. The marking on the optics cover identifies
the 0° axis. The bottom of the sensor is the reference surface for the scan
plane.

The scan plane can deviate vertically because of conical error and tilt. For
picoScan150 the combined scan-field flatness is ±1°; typical conical error is
±0.4° and typical tilt is ±0.6°. Tilt can often be compensated by adjusting
the mounting angle, for example with the
[fine-alignment bracket](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/mounting/#accessory-2136134).
Conical error can only be corrected over a small viewing range.

### Filters and Edge Hits {#filters-and-edge-hits}

Phases: Testing, Design-in.

Select [filters](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/) for the application and
test their effect on detection and latency. A beam that strikes an edge may
return signals from objects at different distances, producing an incorrect
distance. This can occur at horizontal and vertical edges. The picoScan150
uses HDDM+ and multi-echo processing and can report up to three echoes per
beam. The echo filter can select which echoes are output.

### Readiness and Diagnostics {#readiness-and-diagnostics}

Phases: Testing, Design-in.

Confirm that the sensor is ready before relying on measurement data. A sensor
that is not ready may be starting, logged in, or in an error state. Use
[Device State](https://sickag.github.io/sick_lidar_developer_guide/shared-features/device-state/) to read the status or
configure a digital output for **Device not ready**. Diagnose errors with the
event log in Sentio Direct; see [Diagnostics](https://sickag.github.io/sick_lidar_developer_guide/troubleshooting/diagnostics/)
and [Error Codes](https://sickag.github.io/sick_lidar_developer_guide/troubleshooting/error-codes/).

Keep the LEDs visible after installation when local status indication is
needed. They can be disabled, in which case they do not indicate readiness or
field status. See the [picoScan150 LED states](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/graphical-user-interface/#status-leds).

## Mechanical Integration {#mechanical-integration}

### Housing, Field of View, and Screens {#housing-field-of-view-and-screens}

Phase: Design-in.

Leave sufficient clearance between the scan range and the platform housing.
The housing must not obstruct the transmitted or returning light or create
reflections that the sensor detects. Beam divergence increases the spot size
with distance, so allow for the returning beam when sizing an opening.

The optics cover has a scratch-resistant coating, but scratches can cause
reflections and incorrect measurements. Position the sensor to protect the
cover and do not apply external pressure to it. A protection hood can reduce
exposure to scratches and ambient light, but it can also restrict the field of
view. For example, the
[200° weather protection bracket](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/mounting/#accessory-2140840)
reduces the nominal 276° scan range to 200°.

A protective screen in front of the sensor also affects measurement. If one is
needed, use a thin, scratch-resistant screen with an anti-reflective surface
and low refractive index. Mount it at a slight angle to avoid direct reflection
into the receiver, and prevent dust from collecting on it. Test the screen with
the real targets; consider multi-echo output and the
[fog filter](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#fog-filter).

### Orientation and Brackets {#orientation-and-brackets}

Phase: Design-in.

The sensor may be mounted upside down. Relative to the sensor coordinate
system, its laser rotates counterclockwise regardless of the installed
orientation. See [Coordinate System](https://sickag.github.io/sick_lidar_developer_guide/shared-features/coordinate-system/).

Use the three bottom or two rear mounting threads. The
[mounting accessory examples](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/mounting/) show brackets for
standard mounting, weather protection, and fine alignment. The system plug can
face horizontally to the rear or vertically downward. Leave space for the plug,
its cables, and subsequent replacement.

Account for thermal expansion when designing mounting-hole spacing. The sensor
housing is aluminum with a Suretec650 coating; the optics cover is coated
polycarbonate, and the system plug is passivated, black-lacquered zinc. The
device center of gravity is available in the CAD model linked from the
[picoScan100 overview](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/#downloads).

### Shock and Vibration {#shock-and-vibration}

Phase: Design-in.

Compare the platform's shock and vibration loads with the sensor's specified
test conditions. Mount the sensor with vibration isolation and use dampers
where necessary. For strong vibration, use all five mounting points. Avoid
assuming that a passed laboratory test guarantees measurement availability
under every vibration load.

For test severity level 1, the picoScan150 was tested with sinusoidal vibration
at 5 g from 10 Hz to 500 Hz, random vibration at 4.24 g root mean square (RMS)
from 10 Hz to 250 Hz, and a single shock of 50 g for 11 ms. At test severity
level 2, the corresponding tests used 10 g from 10 Hz to 500 Hz, 13.5 g RMS
from 10 Hz to 500 Hz, and 100 g for 6 ms. Measurement data availability can
be restricted during these tests, depending on the scan rate and severity.

### Ventilation and Heat {#ventilation-and-heat}

Phase: Design-in.

Keep the ventilation element open: do not cover it with a label, paint it, or
seal it against a mounting bracket. Prevent water from pooling on it and leave
a small gap to the bracket. The element allows pressure equalization and air
exchange.

Connect the sensor thermally to a large mounting surface to help dissipate
heat, and avoid enclosing it in a heat-insulated space. After prolonged
moisture exposure or rapid temperature changes, moisture inside the housing
may take minutes or even hours to escape after power-on.

## Environmental Influences {#environmental-influences}

### Temperature, Condensation, and Contamination {#temperature-condensation-and-contamination}

Phases: Testing, Design-in, Lifecycle.

Rapid temperature changes, such as moving from cold storage into a warm hall,
can fog the optics cover and limit measurements. Avoid abrupt temperature
changes where possible. Configure
[contamination indication](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/contamination-indication/)
to report contamination; heavy contamination can reflect emitted light back
to the sensor and cause inaccurate measurements.

The picoScan150 ambient operating and permitted switch-on range is −33 °C to
+50 °C. The specified switch-on range for immediate readiness is −5 °C to
+50 °C; normal startup still applies, and startup can take longer below −5 °C.
Cables can have different
temperature limits. For outdoor scenarios, the [SICK Support Portal](https://support.sick.com/)
article
“picoScan150: Possible challenges and countermeasures in outdoor applications”
discusses additional conditions and countermeasures.

### Water and Cleaning {#water-and-cleaning}

Phases: Design-in, Lifecycle.

The picoScan150 has IP65 and IP67 ingress protection ratings when the system plug is
mounted, connected cables are tightened, and unused connections are sealed
with protective caps. Avoid standing water on the sensor and provide drainage
where needed. Consider the enclosure rating and the actual cleaning method
when testing water exposure.

### Magnetic Fields {#magnetic-fields}

Phases: Testing, Design-in.

Inductive charging can produce strong magnetic fields, especially where
charging strips branch or fields overlap. These fields can affect sensor
operation; consider additional shielding and test the installed platform.
Magnets near the internal motor can cause an imbalance that stops the sensor
if a limit is exceeded. Test operation near magnets in their intended positions.

### Other Light Sources {#other-light-sources}

Phases: Testing, Design-in.

Consider sunlight, welding arcs, photoelectric sensors, and the platform's own
lighting during tests. A hood can shade the sensor from ambient light. The
sensor's optical bandpass filter rejects visible light; nevertheless, evaluate pulsed
light sources near its 905 nm wavelength, particularly within ±30 nm.

HDDM+ uses multiple, randomly timed subpulses per measurement point, making
mutual interference between sensors unlikely, but not impossible. Arrange
devices to minimize light received directly from other sensors and validate
the installation. Sources emitting at 905 nm can interfere when their
radiation directly reaches the sensor.

## Electrical and Software Integration {#electrical-and-software-integration}

### Supply and Cabling {#supply-and-cabling}

Phase: Design-in.

Battery voltage can vary during operation. For the power connector, the
picoScan150 supply range is 9 V DC to 30 V DC at the sensor. Include cable
voltage drop and startup load in the design; the
[Cable Dimensioning](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/cable-dimensioning/) calculator helps estimate both.
Typical power consumption is 4.5 W; the maximum is 17 W with loaded digital
outputs, depending on the system plug. Include these loads when sizing the
battery.

For electromagnetic compatibility (EMC), route cables simply without coiling
excess lengths and use shielded cables where interference is a concern. CAT 5
Ethernet cable is recommended. Evaluate the installed system against its
applicable EMC requirements; device tests include industrial emission and
immunity standards IEC 61000-6-4 and IEC 61000-6-2, among others, and
application-specific tests.

### Boot and Readiness {#boot-and-readiness}

Phase: Design-in.

Power-up time describes when the device becomes reachable on the network, not
when it is fully ready to measure. Full readiness typically takes longer and
may take longer still in the cold. The device is designed for continuous
operation. Use
[Device State](https://sickag.github.io/sick_lidar_developer_guide/shared-features/device-state/) instead of assuming that
network reachability means measurement readiness.

### Timestamps and Synchronization {#timestamps-and-synchronization}

Phases: Testing, Design-in.

Measurement timestamps help relate distance values to the position of a moving
platform. They are transported with measurement data, so network transport
affects when the host receives them. Synchronize device clocks using NTP or
PTP when correlating multiple sensors; see
[Time Synchronization](https://sickag.github.io/sick_lidar_developer_guide/shared-features/time-synchronization/).

### Access, Drivers, and Updates {#access-drivers-and-updates}

Phase: Design-in.

Change default passwords to prevent unauthorized reconfiguration. See
[User Levels](https://sickag.github.io/sick_lidar_developer_guide/shared-features/user-levels/),
[Cybersecurity](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/cybersecurity/), and the
[Cybersecurity Hardening Guide](https://www.sick.com/8029481).

ROS 1, ROS 2, C++, and Python integration options are listed in
[Coding Tools & Examples](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/coding-tools-and-examples/) and
[ROS Integration](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/). Firmware can be updated with
Sentio Direct or SOPAS ET; SICK AppManager also supports semi-automatic
updates using a batch file. See [Firmware Update](https://sickag.github.io/sick_lidar_developer_guide/shared-features/firmware-update/).

### System Plug and Configuration {#system-plug-and-configuration}

Phases: Testing, Design-in, Production, Lifecycle.

Keep the system plug covered or connected, including during device
replacement, and make it accessible for service. Switch off the supply
before mounting or removing it. Before fitting the plug, ensure that the plug,
device seal, and connection area are clean, dry, and undamaged.

The plug can retain saved network parameters for a replacement sensor when
the same plug remains installed. Cloning can be disabled on supported
firmware. A replacement plug does not itself carry the old plug's saved
configuration. Keep a separate
[configuration backup](https://sickag.github.io/sick_lidar_developer_guide/configuration/configuration-backup-and-restore/)
for the complete device configuration.

## Positioning and Field Evaluation {#positioning-and-field-evaluation}

### Reference Targets {#reference-targets}

Phases: Testing, Design-in.

Reference targets can help a platform approach charging or transfer stations
precisely. Use a target that produces a reliable return, such as SICK
reflective material [5600079](https://www.sick.com/5600079). Place reflectors
within the scan field when using received signal strength (RSSI) to identify
them. Reference geometries can also be used. Test recognition with the actual
target and platform.

### Ground Hits {#ground-hits}

Phases: Design-in, Production, Lifecycle.

On uneven ground, vehicle pitch can briefly bring the ground into the scan
plane and trigger object detection. If the motion cannot be avoided, consider
temporal filtering in field evaluation and test the resulting detection and
response time. A longer [detection time](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/field-evaluation/#response-time)
can reject brief events but also delays detection. The
[ground filter](https://sickag.github.io/sick_lidar_developer_guide/on-device-applications/field-evaluation/#ground-filter-multiscan100)
described elsewhere in the guide is specific to multiScan100, not picoScan150.

## Production and Service {#production-and-service}

### Screws, Connections, and Cables {#screws-connections-and-cables}

Phase: Production.

Use suitable M4 mounting screws and do not exceed the blind-hole depths:
4.2 mm or 5.4 mm, depending on the mounting hole. The maximum tightening
torque for the device mounting and system-plug screws is 2 Nm. Use suitable
tools for the screws and M12
connections; SICK offers torque screwdriver
[2081618](https://www.sick.com/2081618) for the connections.

Use the correct [picoScan150 pin assignment and cables](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/electrical-connection/)
for the installed system plug. Observe the bend radius specified for each
selected cable, and inspect connections as part of production and service.
