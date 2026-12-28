"""List or export data from a native Sentio Direct format 1.0 recording ZIP.

Example code: MIT License (https://opensource.org/license/mit), © 2026 SICK AG.
Provided as is, without warranty. Test it before you use it with a machine or
in production.
"""

import argparse
import csv
import json
import struct
import sys
from zipfile import ZipFile

import msgpack


def decode(archive, frame, layer, fields):
    if "recording-info.json" not in archive.namelist():
        raise ValueError("Expected a native Sentio Direct recording or snapshot ZIP")
    info = json.loads(archive.read("recording-info.json"))
    if info["formatVersion"] != "1.0":
        raise ValueError(f"Unsupported recording format: {info['formatVersion']}")
    timeline = json.loads(archive.read("timeline.json"))
    times = timeline["frame"]
    if len(times) != info["frameCount"]:
        raise ValueError("Frame count and timeline disagree")

    writer = csv.writer(sys.stdout, lineterminator="\n")
    if fields:
        if not timeline.get("fields"):
            raise ValueError("No field results in this archive")
        writer.writerow(["time_ms", "list_index", "state"])
        for i, time_ms in enumerate(timeline["fields"]):
            entry = msgpack.unpackb(archive.read(f"fields-{i:05d}.msgpack"))
            for index, result in enumerate(entry["EvaluationResultList"]):
                writer.writerow([time_ms, index, result["State"]])
        return

    if not 0 <= frame < len(times):
        raise ValueError(f"Frame {frame} is outside 0..{len(times) - 1}")
    objects = msgpack.unpackb(archive.read(f"frame-{frame:05d}.msgpack"))
    if layer is None:
        print(f"{len(times)} frame(s), {info['durationInMs']} ms; "
              f"frame {frame} at {times[frame]} ms")
    for obj in objects:
        for item in obj["payload"]["Iconics"]:
            if item["class"] != "Image":
                continue
            image = item["data"]["Data"]
            width, height = image["Width"], image["Height"]
            kind = image["ImageType"]
            if layer is None:
                print(f"{obj['name']}: {width} x {height}, {kind}")
            elif obj["name"] == layer:
                pixels = image["Pixels"]
                endian = {"little": "<", "big": ">"}[pixels["endian"]]
                code = {"uint16": "H", "float32": "f"}[kind]
                row = struct.Struct(f"{endian}{width}{code}")
                if (width <= 0 or height <= 0 or pixels["elemTypes"] != [kind]
                        or pixels["elemSz"] != struct.calcsize(code)
                        or pixels["numOfElems"] != width * height
                        or len(pixels["data"]) != row.size * height):
                    raise ValueError(f"Inconsistent pixel layout for {layer}")
                writer.writerows(row.iter_unpack(pixels["data"]))
                return
    if layer is not None:
        raise ValueError(f"No image named {layer!r} in frame {frame}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive")
    parser.add_argument("--frame", type=int, help="zero-based frame index (default: 0)")
    output = parser.add_mutually_exclusive_group()
    output.add_argument("--layer", help="write this image as a CSV matrix")
    output.add_argument("--fields", action="store_true", help="write all field results as CSV")
    args = parser.parse_args()
    if args.fields and args.frame is not None:
        parser.error("--fields uses its own timeline, not --frame")
    with ZipFile(args.archive) as source:
        decode(source, args.frame or 0, args.layer, args.fields)
