#!/usr/bin/env python3
"""Writes the Flyway seed of the picture catalog from the reviewed Bildzoom content packs.

Only entries with a Commons file and without `excluded` go in. Run once; after delivery the SQL
file is the source and is not changed again.
Usage: scripts/bildzoom-startbestand.py <inhaltspakete-folder> <output.sql>
"""
import json
import sys
from pathlib import Path

PACKS = ["gegenstaende", "tiere", "sehenswuerdigkeiten", "logos", "personen"]
MAX_AUTHOR = 200


def content_of(picture):
    image = picture["image"]
    content = {
        "answer": picture["answer"],
        "accepted": picture["accepted"],
        "tooGeneral": picture["tooGeneral"],
        "confusions": picture["confusions"],
        "difficulty": picture["difficulty"],
        "file": image["file"],
        "author": (image.get("author") or "")[:MAX_AUTHOR] or None,
        "licence": image["licence"],
        "licenceUrl": image.get("licenceUrl"),
    }
    focus = image.get("focus")
    if focus:
        content["focusX"], content["focusY"] = focus["x"], focus["y"]
    return content


def main(folder, output):
    lines = [
        "-- Do not change this migration once it has been delivered: Flyway refuses to start when the",
        "-- checksum of an applied migration changes. Correct start pictures with a new migration.",
        "",
        "INSERT INTO picture_packs (id, name, position) VALUES",
    ]
    packs = [json.loads((Path(folder) / f"{pack}.json").read_text(encoding="utf-8")) for pack in PACKS]
    lines.append(
        ",\n".join(
            f"  ('{pack['pack']}', '{pack['name']}', {position})"
            for position, pack in enumerate(packs, start=1)
        )
        + ";"
    )
    rows = []
    for pack in packs:
        if not pack.get("reviewed"):
            raise SystemExit(f"Paket {pack['pack']} ist nicht geprüft")
        for picture in pack["pictures"]:
            if picture.get("excluded") or not picture["image"].get("file"):
                continue
            text = json.dumps(content_of(picture), ensure_ascii=False)
            assert "$q$" not in text
            rows.append(f"  ('{picture['id']}', '{pack['pack']}', $q$ {text} $q$)")
    lines += ["", "INSERT INTO pictures (id, pack, content) VALUES", ",\n".join(rows) + ";", ""]
    Path(output).write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(rows)} Bilder")


if __name__ == "__main__":
    main(*sys.argv[1:])
