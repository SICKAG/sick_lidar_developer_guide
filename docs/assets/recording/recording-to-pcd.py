"""Convert a Sentio Direct recording ZIP to one binary PCD file per scan.

Usage: python recording-to-pcd.py RECORDING.zip OUTPUT_FOLDER

Example code: MIT License (https://opensource.org/license/mit), © 2026 SICK AG.
Provided as is, without warranty. Test it before you use it with a machine or
in production.
"""

import sys
import zipfile
from pathlib import Path

import msgpack
import numpy as np


def image(entry):
    data = entry["payload"]["Iconics"][0]["data"]["Data"]
    dtype = np.dtype(data["ImageType"]).newbyteorder("<")
    pixels = np.frombuffer(data["Pixels"]["data"], dtype=dtype)
    return pixels.reshape(data["Height"], data["Width"])


def align_image(values, shape):
    if values.shape == shape:
        return values
    if values.T.shape == shape:
        return values.T
    raise ValueError(f"Image shape {values.shape} does not match distance shape {shape}")


def expand_index(entry, shape):
    values = np.asarray(entry["payload"]["Iconics"][0]["data"]["Values"], dtype="<u4")
    if values.size == shape[0]:
        return np.broadcast_to(values.reshape(-1, 1), shape)
    if values.size == shape[1]:
        return np.broadcast_to(values.reshape(1, -1), shape)
    raise ValueError(f"Index map length {values.size} does not match distance shape {shape}")


def write_pcd(path, points):
    names = list(points)
    dtypes = [points[name].dtype.newbyteorder("<") for name in names]
    packed = np.empty(len(points["x"]), dtype=list(zip(names, dtypes)))
    for name in names:
        packed[name] = points[name]

    sizes = [dtype.itemsize for dtype in dtypes]
    types = [{"f": "F", "i": "I", "u": "U"}[dtype.kind] for dtype in dtypes]
    header = (
        "VERSION .7\n"
        f"FIELDS {' '.join(names)}\n"
        f"SIZE {' '.join(map(str, sizes))}\n"
        f"TYPE {' '.join(types)}\n"
        f"COUNT {' '.join('1' for _ in names)}\n"
        f"WIDTH {len(packed)}\nHEIGHT 1\nVIEWPOINT 0 0 0 1 0 0 0\n"
        f"POINTS {len(packed)}\nDATA binary\n"
    )
    path.write_bytes(header.encode() + packed.tobytes())


def main(zip_path, out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path) as archive:
        names = sorted(
            name for name in archive.namelist()
            if Path(name).name.startswith("frame-") and name.endswith(".msgpack")
        )

        def read(name):
            return {
                entry["name"]: entry
                for entry in msgpack.unpackb(archive.read(name), raw=False)
            }

        frames = {name: read(name) for name in names}
        angle_frame = next(
            (
                frame for frame in frames.values()
                if "AzimuthAngles_1_1" in frame and "ElevationAngles_1_1" in frame
            ),
            None,
        )
        if angle_frame is None:
            raise ValueError("Recording contains no azimuth and elevation angle frames")

        for name, frame in frames.items():
            if "AzimuthAngles_1_1" in frame and "ElevationAngles_1_1" in frame:
                angle_frame = frame

            distance_name = next(
                (key for key in sorted(frame) if key.startswith("Distance_")),
                None,
            )
            if distance_name is None:
                continue

            distance = image(frame[distance_name])
            angle_data = image(angle_frame["AzimuthAngles_1_1"]).reshape(-1)
            elevation_data = image(angle_frame["ElevationAngles_1_1"]).reshape(-1)
            height, width = distance.shape
            if angle_data.size == width and elevation_data.size == height:
                theta = angle_data.reshape(1, width)
                phi = elevation_data.reshape(height, 1)
            elif angle_data.size == height and elevation_data.size == width:
                theta = angle_data.reshape(height, 1)
                phi = elevation_data.reshape(1, width)
            else:
                raise ValueError(f"Angle dimensions do not match distance shape {distance.shape}")

            scale = frame["DistanceScalingFactor"]["payload"]["Iconics"][0]["data"]["Values"][0]
            distance_m = distance * (scale / 1000.0)
            x = distance_m * np.cos(phi) * np.cos(theta)
            y = distance_m * np.cos(phi) * np.sin(theta)
            z = -distance_m * np.sin(phi)
            valid = distance > 0

            points = {
                "x": x[valid].astype("<f4"),
                "y": y[valid].astype("<f4"),
                "z": z[valid].astype("<f4"),
            }
            for entry_name, field_name in (
                ("Rssi_", "rssi"),
                ("Properties_", "properties"),
            ):
                entry = next(
                    (value for key, value in frame.items() if key.startswith(entry_name)),
                    None,
                )
                if entry is not None:
                    points[field_name] = align_image(image(entry), distance.shape)[valid]

            ambient = frame.get("AmbientLight", angle_frame.get("AmbientLight"))
            if ambient is not None:
                points["ambient_light"] = align_image(image(ambient), distance.shape)[valid]

            for entry_name, field_name in (
                ("SlotIndexMap", "slot_index"),
                ("LayerIndexMap", "layer_index"),
            ):
                if entry_name in frame:
                    points[field_name] = expand_index(frame[entry_name], distance.shape)[valid]

            path = out / Path(name).with_suffix(".pcd").name
            write_pcd(path, points)
            print(f"{path}: {len(points['x'])} points, fields: {', '.join(points)}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: recording-to-pcd.py RECORDING.zip OUTPUT_FOLDER")
    main(sys.argv[1], sys.argv[2])
