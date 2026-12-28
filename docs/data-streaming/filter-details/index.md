# LiDAR Filters: Echo, Fog, Particle, and Moving Average

> How SICK LiDAR on-sensor filters change measurement data, including echo, particle, ground, averaging, layer, field-of-view, and distance filters.

Source: https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/

# Filter Details {#filter-details}

Filters run on the sensor and change the measurement data before it is sent. Use them to reduce bandwidth, remove unwanted points, and keep the data your application needs. The available filters and their settings differ between devices; each section lists the devices it applies to.

<p class="table-caption" markdown>**Filter Details:** filter, effect, side effect, and devices.</p>

| Filter | Effect | Side effect | Devices |
| --- | --- | --- | --- |
| [Interval](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#interval-filter) | Sends only every n-th scan | Lower output rate | multiScan100, multiScan200, picoScan150 |
| [Fog](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#fog-filter) | Removes fog echoes at close range | - | multiScan100, multiScan200, picoScan150 |
| [Echo](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#echo-filter) | Selects which echoes are sent | - | LRS4000, multiScan100, multiScan200, picoScan150 |
| [Particle](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#particle-filter) | Removes dust, rain, and snow hits | Device-specific settings and latency | LRS4000, multiScan100, multiScan200, picoScan100 |
| [Moving average](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#moving-average-filter) | Averages distances over several scans | Delayed output | multiScan100, multiScan200, picoScan150 |
| [Blooming](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#blooming-filter) | Removes blooming artifacts next to highly reflective objects | - | multiScan200 |
| [Angle range](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#angle-range-filter) | Limits horizontal output; multiScan200 also supports vertical ROI | Partly masked Compact segments retain their size | multiScan100, multiScan200, picoScan150 |
| [Layer](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#layer-filter) | Removes complete scan layers from the output | Reduced vertical coverage | multiScan100 |
| [Vertical FoV](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#vertical-fov-filter) | Keeps nested vertical regions at different resolutions | Raw stream only | multiScan200 |
| [Angle range focus](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#angle-range-focus-filter) | Keeps a 3D angle range with an optional full-resolution region | Raw stream only | multiScan200 |
| [Rectangular](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#rectangular-filter) | Keeps points inside an X/Y rectangle | Other points set to 0; data size unchanged | multiScan100, picoScan150 |
| [Distance](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#distance-filter) | Keeps points inside a radial range | Other points set to 0; data size unchanged | LRS4000, multiScan100, picoScan150 |
| [Ground](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#ground-filter) | Filters ground returns with configurable thresholds | Variant and configuration dependent | multiScan100, multiScan200 |
| [Sensitivity mode](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#sensitivity-mode) | Trades receiver sensitivity against robustness | Higher sensitivity adds noise in ambient light | LRS4000, multiScan200, picoScan150 |
| [Mean and median](https://sickag.github.io/sick_lidar_developer_guide/data-streaming/filter-details/#mean-and-median-lrs4000) | Median removes outliers; mean averages over several scans. Settings `LFPmedianfilter` and `MeanFilter` in the [OpenAPI](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-rest-openapi/) | Delayed output | LRS4000 |

Active filters run one after another, each on the result of the previous one, in this order:

<p class="table-caption" markdown>**Filter Details:** device and filter processing order.</p>

| Device | Processing order |
| --- | --- |
| LRS4000 | Particle → echo → median → mean |
| multiScan100 | Fog → echo → particle → moving average → data reduction |
| multiScan200 | Fog → echo → particle → interval → blooming → angle range ([details](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/graphical-user-interface/#filter)) |
| picoScan100 | Fog → echo → particle → moving average → data reduction and region of interest |

Each active filter adds processing time and therefore output latency. For exact parameter names and value ranges, see the product's OpenAPI reference: [LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-rest-openapi/), [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/), [multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/), or picoScan100 ([picoScan120](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan120/api-rest-openapi/), [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/api-rest-openapi/)).

## Interval Filter {#interval-filter}

Compatible with: multiScan100 multiScan200 picoScan100

The interval filter reduces the scan output rate by a configurable reduction
factor from 2 to 50. For example, a factor of three outputs only every third
scan, reducing the output rate to one third. On picoScan100, this REST setting
is exposed by the picoScan150 OpenAPI.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/interval-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/interval-filter.webp" width="800" height="450" alt="Interval Filter animation, 2D scan plane and 3D point cloud: with reduction factor 3, the walking person moves in steps" loading="lazy"></picture>
  *With reduction factor 3, the walking person moves in steps. The strip in the footer shows which scans are sent.*
</div>

## Fog Filter {#fog-filter}

Compatible with: multiScan100 multiScan200 picoScan100

The fog filter removes unwanted echoes at close range (approximately 3 m). This
reduces false activations in fog. On picoScan100, this REST setting is exposed
by the picoScan150 OpenAPI.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/fog-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/fog-filter.webp" width="800" height="450" alt="Fog Filter animation, 2D scan plane and 3D point cloud: fog echoes inside the ≈ 3 m ring are removed; the real targets stay" loading="lazy"></picture>
  *Fog echoes inside the ≈ 3 m ring are removed; the real targets stay.*
</div>

## Echo Filter {#echo-filter}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

The echo filter suppresses measurement data caused by edge hits, rain, dust,
snow, and other ambient conditions. Pulses attributed to undesirable ambient
conditions are not output. The selectable echoes differ by device:

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/echo-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/echo-filter.webp" width="800" height="450" alt="Echo Filter animation, 2D scan plane and 3D point cloud: all echoes, then first and last echo" loading="lazy"></picture>
  *All echoes, then first and last echo. The multiScan200 can also output the strongest echo.*
</div>

<p class="table-caption" markdown>**Echo Filter:** device and selectable echoes.</p>

| Device | Selectable echoes |
| --- | --- |
| picoScan150 | First echo, last echo, or all echoes |
| multiScan200 | First echo, last echo, strongest echo, all echoes, or all echoes with the strongest first |
| LRS4000, multiScan100 | Read the selectable echo options for the installed firmware in the device's OpenAPI description. |

On the multiScan200 with firmware 1.2.0, the default is **Strongest**, which
keeps the echo with the highest signal strength. Field evaluation always uses
a single echo. If all echoes are selected, it uses the first echo.

<img src="https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/img/configuration-echo-filter.png" alt="Echo filter example" style="max-width: 100%; height: auto;">
*Example of retaining or suppressing an echo caused by ambient conditions.*

## Particle Filter {#particle-filter}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

The particle filter suppresses small, irrelevant reflection pulses caused by
dust, raindrops, snowflakes, and similar particles. The filter settings differ
by device.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/particle-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/particle-filter.webp" width="800" height="450" alt="Particle Filter animation, 2D scan plane and 3D point cloud: the circled particle and its chart: the distance step to the neighbouring beams" loading="lazy"></picture>
  *The circled particle and its chart: the distance step to the neighbouring beams.*
</div>

<p class="table-caption" markdown>**Particle Filter:** device and settings.</p>

| Device | Settings |
| --- | --- |
| LRS4000 | On/off and a distance-step threshold from 500 to 5000 mm |
| multiScan100 | On/off and a distance-step threshold from 20 to 5000 mm |
| multiScan200 | On/off, a distance threshold from 20 to 2000 mm, and the minimum number of neighbors from 0 to 8 |
| picoScan100 | On/off and a distance-step threshold from 20 to 5000 mm |

For LRS4000, multiScan100, and picoScan100, the threshold is the required
distance step between the echo to be filtered and the echoes of surrounding
beam angles. On multiScan200, a point needs at least the configured number of
neighboring measurements within the distance threshold. In interlaced
multiScan200 scan configurations (10 to 12), the filter compares measurements
from different angular positions, so its effect can change. In the Compact
format (telegram type 6), bit 6 of the multiScan200 echo properties marks
points detected as particles.

## Moving Average Filter {#moving-average-filter}

Compatible with: multiScan100 multiScan200 picoScan100

On picoScan150, the moving average filter smooths distance values by calculating the arithmetic
mean over several scans of the same point. Configure an averaging depth of two
to four scans. The first value is output only after the configured number of
scans; invalid distance values (`0`) are excluded from the average.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/moving-average-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/moving-average-filter.webp" width="800" height="450" alt="Moving Average Filter animation, 2D scan plane and 3D point cloud: single scans jitter; averaged over 4 scans they settle" loading="lazy"></picture>
  *Single scans jitter; averaged over 4 scans they settle. Example from the page: 1100 · 1200 · 1150 · 1170 mm → 1155 mm.*
</div>

Example of a four-scan moving average for representative angular positions
(distance values in mm):

<p class="table-caption" markdown>**Moving Average Filter:** scan/output, angle 3, angle 4, angle 5, angle 6, angle 7, and angle 8.</p>

| Scan/output | Angle 3 | Angle 4 | Angle 5 | Angle 6 | Angle 7 | Angle 8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Scan 1 | 1100 | 1100 | 1150 | 1150 | 1380 | 1380 |
| Scan 2 | 1200 | 1200 | 1190 | 950 | 1500 | 1500 |
| Scan 3 | 1150 | 1450 | 1200 | 1200 | 1450 | 1450 |
| Scan 4 | 1170 | 1170 | 1220 | 1220 | 1470 | 1150 |
| 1. Output (scans 1–4) | 1155 | 1230 | 1190 | 1130 | 1450 | 1370 |
| Scan 5 | 0 | 1110 | 1150 | 1150 | 1380 | 1380 |
| 2. Output (scans 2–5) | 1173 | 1233 | 1190 | 1130 | 1450 | 1370 |
| Scan 6 | 1200 | 1210 | 1190 | 0 | 1500 | 1500 |
| 3. Output (scans 3–6) | 1173 | 1235 | 1190 | 1190 | 1450 | 1370 |
| Scan 7 | 1150 | 0 | 1200 | 1200 | 1450 | 1450 |
| 4. Output (scans 4–7) | 1173 | 1163 | 1190 | 1190 | 1450 | 1370 |

Individual outliers still influence the average. Invalid distance values (`0`)
are excluded, so fewer scans contribute at those positions (for example angle 3
in the 2nd output: (1200 + 1150 + 1170) / 3 = 1173).

On multiScan200, the moving average filter is called high precision mode and
can only be switched on or off. It averages the distance of each point over
several scans, which reduces distance noise while the output rate stays the
same. The output is delayed by about 0.5 s. If the distance of an object
changes significantly, averaging stops for that object. Use it for static
scenes only. It has no effect in interlaced scan configurations (10 to 12).

On multiScan100, the REST API exposes `LFPmovingAveragingFilter`. Check the
OpenAPI description for the available averaging depth and limits for the
installed firmware.

## Blooming Filter {#blooming-filter}

Compatible with: multiScan200

Highly reflective objects such as retroreflectors can create false points next
to the object (blooming). The blooming filter removes them. Select the strength
low, medium (default), or strong. In the Compact format (telegram type 6),
bit 2 of the echo properties marks points detected as blooming.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/blooming-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/blooming-filter.webp" width="800" height="450" alt="Blooming Filter animation, 2D scan plane and 3D point cloud: false points beside the retroreflector are removed" loading="lazy"></picture>
  *False points beside the retroreflector are removed.*
</div>

## Angle Range Filter {#angle-range-filter}

Compatible with: multiScan100 multiScan200 picoScan100

The available angle range controls depend on the device. multiScan100 and
picoScan150 use horizontal start/stop angles; multiScan100 uses the layer
filter for vertical coverage. multiScan200 also supports vertical regions
and focus settings. A beam increment subsamples the selected data.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/angle-range-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/angle-range-filter.webp" width="800" height="450" alt="Angle Range Filter animation, 2D scan plane and 3D point cloud: horizontal range, beam increment 2, then the multiScan200 vertical range" loading="lazy"></picture>
  *Horizontal range, beam increment 2, then the multiScan200 vertical range. The output-data bar shrinks.*
</div>

<p class="table-caption" markdown>**Angle Range Filter:** comparison criterion, multiScan100, multiScan200, and picoScan150.</p>

| | multiScan100 | multiScan200 | picoScan150 |
| --- | --- | --- | --- |
| Horizontal range | −180° to +180° | −180° to +180° | −138° to +138° |
| Vertical range | Use the layer filter | −90° to +90° | Not applicable (2D) |
| Beam increment | 1 to 20 | 1 to 50, separately for horizontal and vertical | 1 to 20 |

Complete Compact segments outside the horizontal range are not transmitted.
Partly selected segments can retain zero-filled measurements and their full
byte size. The exact savings from subsampling, vertical ROI, and focus depend
on the serialized layout; verify them in a capture. The ambient-light image is
limited by the configured data-reduction settings too.

## Layer Filter {#layer-filter}

Compatible with: multiScan100

The multiScan100 layer filter removes complete scan layers from the output
data. Configure one Boolean value per layer through `LFPlayerFilter`; only
enabled layers are serialized. This reduces the data volume when an application
needs only part of the sensor's vertical coverage. The filter changes the
output, not the physical scan performed by the sensor.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/layer-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/layer-filter.webp" width="800" height="450" alt="Layer Filter animation, 2D scan plane and 3D point cloud: a side view shows the fan of layers; disabled layers disappear in both views" loading="lazy"></picture>
  *A side view shows the fan of layers; disabled layers disappear in both views.*
</div>

## Vertical FoV Filter {#vertical-fov-filter}

Compatible with: multiScan200

The multiScan200 CoLa command `verticalAngleRangeFilter` restricts raw
streaming data to an outer vertical region of interest (ROI). An optional inner
ROI must lie completely inside the outer ROI. Each region has its own layer
increment from 1 to 50, so the inner region can retain more vertical detail
while the surrounding region is subsampled more strongly. Layers outside the
outer ROI are not transmitted.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/vertical-fov-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/vertical-fov-filter.webp" width="800" height="450" alt="Vertical FoV Filter animation, 2D scan plane and 3D point cloud: outer ROI, then inner ROI at full resolution and every third layer outside it" loading="lazy"></picture>
  *Outer ROI, then inner ROI at full resolution and every third layer outside it.*
</div>

The filter also limits ambient-light data. In **Full** mode, the remaining
ambient-light region keeps its full vertical resolution. In **Matching** mode,
its vertical resolution matches the primary measurement data, with one
ambient-light pixel per beam.

## Angle Range Focus Filter {#angle-range-focus-filter}

Compatible with: multiScan200

The multiScan200 `angleRangeFocusFilter` restricts raw streaming data to a 3D
field of view defined by horizontal (`theta`) and vertical (`phi`) limits.
Beams outside this range are not transmitted. Separate horizontal and vertical
increments from 1 to 50 can subsample the remaining data.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/angle-range-focus-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/angle-range-focus-filter.webp" width="800" height="450" alt="Angle Range Focus Filter animation, 2D scan plane and 3D point cloud: 3D field of view, then a focus region at full resolution" loading="lazy"></picture>
  *3D field of view, then a focus region at full resolution.*
</div>

An optional focus region preserves full resolution inside a smaller horizontal
or vertical region while the surrounding data remains subsampled. This filter
affects raw data streaming only and does not affect field evaluation.

## Rectangular Filter {#rectangular-filter}

Compatible with: multiScan100 picoScan100

After the measurement filters, data-reduction settings and the region of
interest filter limit the points passed on for further processing. On
picoScan100, this REST setting is exposed by the picoScan150 OpenAPI.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/rectangular-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/rectangular-filter.webp" width="800" height="450" alt="Rectangular Filter animation, 2D scan plane and 3D point cloud: only the points inside the rectangle stay" loading="lazy"></picture>
  *Only the points inside the rectangle stay. The points outside are set to zero, so the data size does not change.*
</div>

When the rectangular filter is active, only scan parts within the rectangle are retained. The filter does not reduce the data; points outside the rectangle are set to zero. Adjust the rectangle by setting the minimum and maximum X and Y values in millimeters.

## Distance Filter {#distance-filter}

Compatible with: LRS4000 multiScan100 picoScan100

The distance filter limits the measured radial distance and therefore affects a
circular area around the product. It does not reduce the data; points outside
the selected radial range are set to zero. To keep a circular area, set the
maximum range to the required radius in millimeters. To keep a ring, set the
maximum range to the required radius and the minimum range to a value greater
than 0 mm. On picoScan100, this REST setting is exposed by the picoScan150
OpenAPI.

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/distance-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/distance-filter.webp" width="800" height="450" alt="Distance Filter animation, 2D scan plane and 3D point cloud: maximum range, then minimum and maximum range" loading="lazy"></picture>
  *Maximum range, then minimum and maximum range. The points outside are set to zero.*
</div>

## Ground Filter {#ground-filter}

Compatible with: multiScan100 multiScan200

The REST API exposes `groundFilterEnable`, `groundFilterThresholds`, and
`groundFilterType` on supported devices. The filter can reduce false
field-evaluation triggers caused by the ground while retaining detection of
small objects when configured correctly. It also affects perpendicular-distance
evaluations. The ground filter is not applied to the raw measurement-data
streaming path. Availability can depend on the variant and software package. See the
[multiScan100 release notes](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/release-notes/),
[multiScan200 release notes](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/release-notes/), and the relevant
[OpenAPI reference](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/).

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/ground-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/ground-filter.webp" width="800" height="450" alt="Ground Filter animation, 2D scan plane and 3D point cloud: ground points are removed; the small object on the ground stays" loading="lazy"></picture>
  *Ground points are removed; the small object on the ground stays.*
</div>

## Sensitivity Mode {#sensitivity-mode}

Compatible with: LRS4000 multiScan200 picoScan100

The REST variable `SensitivityMode` sets the sensitivity of the receiver. A
higher sensitivity increases the scanning range but also measurement noise,
especially in ambient light. The LRS4000 offers `0` NORMAL, `1` INCREASED, and
`2` HIGHEST. The multiScan200 and picoScan150 offer `0` MAXIMUM_ROBUSTNESS, `1`
STANDARD (recommended), and `2` MAXIMUM_DETECTIVITY. For the ambient-light
limits, see the [LRS4000 release notes](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/release-notes/).

## Mean and Median (LRS4000) {#mean-and-median-lrs4000}

Compatible with: LRS4000

On the LRS4000, the median removes outliers and the mean averages over several scans. Both delay the output. The LRS4000 applies them after the particle and echo filters: particle, echo, median, mean. The settings are `LFPmedianfilter` and `MeanFilter` in the [LRS4000 OpenAPI](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/api-rest-openapi/).

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/median-mean-filter.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/median-mean-filter.webp" width="800" height="450" alt="Mean and Median (LRS4000) animation, 2D scan plane and 3D point cloud: spikes are removed first, then the noise is averaged" loading="lazy"></picture>
  *Spikes are removed first, then the noise is averaged. The 3D panel shows the single scan plane of the 2D sensor.*
</div>

<div class="product-scans product-scans--single product-scans--wide">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/sensitivity-mode.png"><img src="https://sickag.github.io/sick_lidar_developer_guide/assets/data-streaming/filters/sensitivity-mode.webp" width="800" height="450" alt="Sensitivity Mode animation, 2D scan plane and 3D point cloud: from maximum robustness to maximum detectivity, the range grows and the low-energy target appears" loading="lazy"></picture>
  *From maximum robustness to maximum detectivity, the range grows and the low-energy target appears. Noise and blooming at the retroreflector grow too.*
</div>
