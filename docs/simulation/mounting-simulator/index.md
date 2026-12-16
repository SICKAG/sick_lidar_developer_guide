# Mounting Simulator for LRS4000, multiScan, and picoScan

> Simulate LRS4000, multiScan100, multiScan200, and picoScan100 mounting height and rotation: field of view, shadows, and scan points.

Source: https://sickag.github.io/sick_lidar_developer_guide/simulation/mounting-simulator/

# Mounting Simulator {#mounting-simulator}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

<noscript>This simulator requires JavaScript.</noscript>
<div class="calculator mounting-sim" data-mounting-simulator>
<svg class="mounting-sim__view" data-sim-view role="img" aria-label="Side view of the sensor, scan layers, field of view, ground hits, objects, and shadows"></svg>
<div class="calculator__results">
<div data-sim-results aria-live="polite">
<p class="mounting-sim__empty" hidden>No objects. Add one with Add object below the view.</p>
<p class="table-caption">Simulated result: scan points, layer hits, and object ranges.</p>
<table class="calculator__table" hidden></table>
</div>
<div class="calculator__status" data-sim-status data-state="info" aria-live="polite">Loading the simulator…</div>
</div>
</div>
*Side view (x–z plane). Light blue: field of view. Blue: beams in range, thick: high-resolution layers; gray: out of range. Object color: remission (dark gray 10 %, white 90 %, honeycomb reflector). Hatched: shadow. Objects beside the plane (y ≠ 0) or rotated are shown as their projection onto the side plane.*

In top and 3D views, overlapping floor points are reduced for readability. A notice appears when the visible floor points are a reduced preview; zoom in to reveal more detail. Every displayed dot is a real simulated ray hit, but the preview is not a measure of scan density. Object shadows remove blocked floor hits without changing the selection of unrelated dots at a fixed view. Hit counts always use every simulated ray.

## Test Targets {#test-targets}

Besides the box and person targets, select a configurable vertical cylinder. Set its diameter and height, as well as the shared position, orientation, remission, and ambient-light parameters.

The simulator also offers test targets from standards in a fixed size.

<p class="table-caption" markdown>**Test Targets:** model, dimensions, and source.</p>

| Model                                           | Dimensions                                                                                 | Source                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Person test object representing a seated person | Lower cylinder: Ø 380 mm × 530 mm; upper cylinder: Ø 140 mm × 270 mm; total height: 800 mm | ISO 18497:2018; verify against the ISO 18497:2024 series |
| 1-year-old child pedestrian target              | Body height: 658 mm; shoulder width: 172 mm; head width: 109 mm                            | ISO 19206-2:2018                                         |

The simulator models the test targets with cylinders and spheres, and its results are an estimate. Always test the mounting with the real device and, for acceptance tests, the physical test target. For a detailed simulation, use [NVIDIA Isaac Sim](https://sickag.github.io/sick_lidar_developer_guide/simulation/nvidia-isaac-sim/) with the SICK models for NVIDIA Omniverse.
