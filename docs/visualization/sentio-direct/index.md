# Sentio Direct: The Built-In LiDAR Web Interface

> Sentio Direct is the built-in web interface for SICK LRS4000, multiScan100, multiScan200, and picoScan100 sensors.

Source: https://sickag.github.io/sick_lidar_developer_guide/visualization/sentio-direct/

# Sentio Direct {#sentio-direct}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

Sentio Direct was previously called SOPASair. Older firmware and existing
screenshots or videos may still show the former name.

Sentio Direct is the sensor's built-in web UI, served directly from the device at `http://192.168.0.1/` with factory settings. There is nothing to install: point a browser at the sensor. Use it to:

- configure the settings available on the selected device,
- draw or teach in field-evaluation zones where the device supports those functions,
- update firmware through the web UI where supported, or use the documented [REST sequence](https://sickag.github.io/sick_lidar_developer_guide/shared-features/firmware-update/),
- create a diagnostic file if the device provides that option.

Screen-by-screen walkthroughs are available for the [LRS4000](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/graphical-user-interface/), [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/graphical-user-interface/), [multiScan200](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/graphical-user-interface/), and [picoScan150](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/picoScan150/graphical-user-interface/). Available menus and functions vary by product family, variant, and firmware. For standard IP address settings, see [Getting Started](https://sickag.github.io/sick_lidar_developer_guide/getting-started/).

For measurement recordings, see the [Sentio Direct Data recorder](https://sickag.github.io/sick_lidar_developer_guide/recording/sentio-direct/) if that function is available on your device.

![Sentio Direct user interface overview](https://sickag.github.io/sick_lidar_developer_guide/assets/picoScan100/img/sentio-direct-home.png)
*Live capture from a picoScan100's Sentio Direct web interface.*
