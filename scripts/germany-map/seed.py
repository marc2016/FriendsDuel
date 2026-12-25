"""Writes the reviewed content packs of "Wo liegt das?" as the seed migration.

    python3 scripts/germany-map/seed.py server/src/main/resources/db/migration/V57__map_place_catalog_seed.sql

Only for a migration that has not been delivered yet.
"""

import json
import pathlib
import sys

PACKS = pathlib.Path(__file__).parents[2] / "openspec/changes/add-map-game/inhaltspakete"
ORDER = ["grossstaedte", "staedte", "wahrzeichen", "natur", "ortsnamen", "woher"]
FIELDS = ["question", "answer", "region", "latitude", "longitude", "source"]


def text(value):
    return "'" + value.replace("'", "''") + "'"


packs = [json.loads((PACKS / f"{name}.json").read_text()) for name in ORDER]
assert all(pack["reviewed"] for pack in packs), "only reviewed packs may be delivered"
rows = [
    f"  ({text(place['id'])}, {text(pack['id'])}, $q$ "
    + json.dumps({field: place[field] for field in FIELDS}, ensure_ascii=False)
    + " $q$)"
    for pack in packs
    for place in pack["places"]
]
names = [f"  ({text(pack['id'])}, {text(pack['name'])}, {place})" for place, pack in enumerate(packs, 1)]
pathlib.Path(sys.argv[1]).write_text(
    "-- Do not change this migration once it has been delivered: Flyway refuses to start when the\n"
    "-- checksum of an applied migration changes. Correct start places with a new migration.\n\n"
    "INSERT INTO map_place_packs (id, name, position) VALUES\n"
    + ",\n".join(names)
    + ";\n\nINSERT INTO map_places (id, pack, content) VALUES\n"
    + ",\n".join(rows)
    + ";\n"
)
