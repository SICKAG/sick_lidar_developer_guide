# LiDAR ROS Bag (db3) Recording and Replay

> Record and replay SICK LiDAR ROS topics with ros2 bag for SLAM, perception, and AMR validation.

Source: https://sickag.github.io/sick_lidar_developer_guide/recording/ros-bag-db3/

# ROS Bag | db3 {#ros-bag-db3}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

<div class="tool-intro" markdown>

![ROS 2](https://sickag.github.io/sick_lidar_developer_guide/assets/integration-notes/ros2-logo.png)
ROS bag recordings capture sensor topics in a ROS environment. They support scenario replay, integrate with robotics frameworks, and suit algorithm development for AMR validation, SLAM, and AI or perception projects. ROS 1 saves them as `.bag` files, ROS 2 as bag databases (`.db3` or `.mcap`).

</div>

To get the sensor data into ROS 2, use [Native ROS 2](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#native-ros-2) where the device supports sensor-side DDS publishing, or [sick_scan_xd](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/ros-integration/#sick_scan_xd) for host-side publishing.

## Record Sensor Topics {#record-sensor-topics}

With the sensor publishing in ROS 2, record the topics you need. Record only the topics your application uses, because point clouds produce large files.

```bash
ros2 bag record -o my_recording /cloud/all_points
```

List the available topics with `ros2 topic list`. Stop the recording with ++ctrl+c++.

## Replay a Recording {#replay-a-recording}

Play the recording back and visualize it in `rviz2`:

```bash
ros2 bag play my_recording
```

Use `ros2 bag info my_recording` to check the recorded topics, message counts, and duration.

For a ROS 1 `.bag`, convert it before replaying it in ROS 2:

```bash
pip install rosbags
rosbags-convert --src my_recording.bag --dst my_recording
ros2 bag play my_recording
```

*picoScan100 example: Record and play back measurement data as a ROS 2 bag (.db3).*

Download the picoScan150 recordings, including frame counts and SHA-256
checksums, from the [picoScan100 Sample Data](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/#ros-bags)
page.

## multiScan100 Sample Recordings {#multiscan100-sample-recordings}

SICK provides multiScan100 sample recordings from production and logistics environments. Use them to validate perception pipelines, object detection, and AMR applications before a sensor is available on site.

<p class="table-caption" markdown>**multiScan100 Sample Recordings:** scenario, basic recording, and advanced recording.</p>

| Scenario | Basic recording | Advanced recording |
| --- | --- | --- |
| Electronic production: people walking by | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-peopleWalkingBy/electronicProduction-peopleWalkingBy-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-peopleWalkingBy/electronicProduction-peopleWalkingBy-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-peopleWalkingBy/electronicProduction-peopleWalkingBy-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-peopleWalkingBy/electronicProduction-peopleWalkingBy-mounting2-advanced/) |
| Electronic production: approaching manufacturing cell | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-approachingManufacturingCell/electronicProduction-approachingManufacturingCell-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-approachingManufacturingCell/electronicProduction-approachingManufacturingCell-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-approachingManufacturingCell/electronicProduction-approachingManufacturingCell-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-approachingManufacturingCell/electronicProduction-approachingManufacturingCell-mounting2-advanced/) |
| Logistics: approaching storage rack | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingStorageRack/logistics-approachingStorageRack-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingStorageRack/logistics-approachingStorageRack-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingStorageRack/logistics-approachingStorageRack-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingStorageRack/logistics-approachingStorageRack-mounting2-advanced/) |
| Logistics: approaching pallets | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingPallets/logistics-approachingPallets-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingPallets/logistics-approachingPallets-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingPallets/logistics-approachingPallets-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingPallets/logistics-approachingPallets-mounting2-advanced/) |
| Logistics: driving through a corridor | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-drivingThroughACorridor/logistics-drivingThroughACorridor-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-drivingThroughACorridor/logistics-drivingThroughACorridor-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-drivingThroughACorridor/logistics-drivingThroughACorridor-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-drivingThroughACorridor/logistics-drivingThroughACorridor-mounting2-advanced/) |
| Electronic production: AGV driving by | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvDrivingBy/electronicProduction-agvDrivingBy-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvDrivingBy/electronicProduction-agvDrivingBy-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvDrivingBy/electronicProduction-agvDrivingBy-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvDrivingBy/electronicProduction-agvDrivingBy-mounting2-advanced/) |
| Electronic production: AGV leaving manufacturing cell | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvLeavingManufacturingCell/electronicProduction-agvLeavingManufacturingCell-mounting1-basic/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvLeavingManufacturingCell/electronicProduction-agvLeavingManufacturingCell-mounting2-basic/) | [Mounting 1](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvLeavingManufacturingCell/electronicProduction-agvLeavingManufacturingCell-mounting1-advanced/) · [Mounting 2](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-agvLeavingManufacturingCell/electronicProduction-agvLeavingManufacturingCell-mounting2-advanced/) |
| Electronic production: two AGVs driving by | [Basic](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-twoAGVsDrivingBy/electronicProduction-twoAGVsDrivingBy-basic/) | [Advanced](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/electronicProduction-twoAGVsDrivingBy/electronicProduction-twoAGVsDrivingBy-advanced/) |
| Logistics: pallet truck driving by | [Basic](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-palletTruckDrivingBy/logistics-palletTruckDrivingBy-basic/) | [Advanced](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-palletTruckDrivingBy/logistics-palletTruckDrivingBy-advanced/) |
| Logistics: approaching an edge | [Basic](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingAnEdge/logistics-approachingAnEdge-basic/) | [Advanced](https://sickdistribution.jfrog.io/artifactory/ros-bag-data-generic-local/multiScan/electronicProduction/logistics-approachingAnEdge/logistics-approachingAnEdge-advanced/) |

All recordings share these properties:

<p class="table-caption" markdown>**multiScan100 Sample Recordings:** property and value.</p>

| Property | Value |
| --- | --- |
| Sensor | multiScan136 / multiScan165 (3D LiDAR) and a camera |
| Application | Mobile robot, indoor |
| Format | ROS 2 bag database (`.db3`) |
| Topics | `/multiscan136/cloud_unstructured_fullframe`, `/multiscan165/cloud_unstructured_fullframe` and camera image topics |

The recordings are `.db3` files and can be replayed in ROS 2 directly. For ROS 1 compatibility, convert them first with the [rosbags](https://pypi.org/project/rosbags/) Python package.

The [multiScan100](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/sample-data/) and [picoScan100](https://sickag.github.io/sick_lidar_developer_guide/picoScan100/sample-data/) Sample Data pages list these recordings with frame counts and SHA-256 checksums.

## Related Articles {#related-articles}

- [multiScan100: rosbag recordings - production hall](https://support.sick.com/sick-knowledgebase/article/?code=KA-09442)
- [picoScan100: rosbag recordings](https://support.sick.com/sick-knowledgebase/article/?code=KA-09356)
