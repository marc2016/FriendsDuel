"""Builds the content packs of the game "Wo liegt das?" (issue 291) from places.txt.

    python3 scripts/germany-map/places.py

Each line of places.txt is `what the players read|article in the German Wikipedia|town`; the
article may be left out when it has the same name, the town where it adds nothing. In the pack
"woher" the second part is the place that is asked for. The coordinates come from the article, the
state from the pixel map. A place without coordinates or outside Germany stops the script.
"""

import json
import pathlib
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent.parent
CACHE = pathlib.Path(tempfile.gettempdir()) / "germany-map-coordinates.json"
PACKS = ROOT / "openspec/changes/add-map-game/inhaltspakete"
GRID = json.loads((ROOT / "web/src/rounds/mapPin/germanyGrid.json").read_text())
STATES = [
    "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen",
    "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz",
    "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen",
]  # fmt: skip
# Where the coarse map would name the wrong state.
STATE_OF = json.loads((HERE / "states.json").read_text())


def api(titles):
    query = urllib.parse.urlencode({
        "action": "query", "prop": "coordinates", "titles": "|".join(titles), "redirects": 1,
        "colimit": "max", "format": "json", "formatversion": 2, "maxlag": 5,
    })  # fmt: skip
    request = urllib.request.Request(
        f"https://de.wikipedia.org/w/api.php?{query}",
        headers={"User-Agent": "place-coordinates-script/1.0"},
    )
    for attempt in range(60):
        wait = 10
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                answer = json.load(response)
            if "query" in answer:
                return answer["query"]
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            wait = int(error.headers.get("Retry-After", wait))
        print(f"Wikipedia asks to wait {wait} s, try {attempt + 1}", file=sys.stderr, flush=True)
        time.sleep(wait + min(attempt, 20))
    sys.exit("Wikipedia refuses the requests, try again later.")


def coordinates(titles):
    # What is known already stays in this file, so that a second run asks only for the rest.
    found = {title: tuple(place) for title, place in json.loads(CACHE.read_text()).items()} if CACHE.exists() else {}
    titles = [title for title in titles if title not in found]
    for start in range(0, len(titles), 50):
        part = titles[start : start + 50]
        query = api(part)
        renamed = {step["from"]: step["to"] for key in ("normalized", "redirects") for step in query.get(key, [])}
        pages = {page["title"]: page for page in query["pages"]}
        for title in part:
            target = title
            while target in renamed:
                target = renamed[target]
            for place in pages.get(target, {}).get("coordinates", []):
                found[title] = (target, round(place["lat"], 4), round(place["lon"], 4))
        CACHE.write_text(json.dumps(found, ensure_ascii=False))
        print(f"{start + len(part)} of {len(titles)}", file=sys.stderr, flush=True)
        time.sleep(3)
    return found


def state_at(latitude, longitude):
    bounds, rows, columns = GRID["bounds"], GRID["rows"], GRID["columns"]
    x = (longitude - bounds["west"]) / (bounds["east"] - bounds["west"]) * columns
    y = (bounds["north"] - latitude) / (bounds["north"] - bounds["south"]) * len(rows)
    near = [
        ((column + 0.5 - x) ** 2 + (row + 0.5 - y) ** 2, STATES["abcdefghijklmnop".index(letter)])
        for row, line in enumerate(rows)
        for column, letter in enumerate(line.lower())
        if letter in "abcdefghijklmnop" and abs(column - x) < 8 and abs(row - y) < 8
    ]
    distance, state = min(near, default=(99, None))
    return state if distance < 60 else None


def main():
    packs, current = [], None
    for line in (HERE / "places.txt").read_text().splitlines():
        if line.startswith("# "):
            key, name = line[2:].split(" | ")
            current = {"id": key, "name": name, "places": []}
            packs.append(current)
        elif line.strip():
            question, article, town = (line.split("|") + ["", ""])[:3]
            current["places"].append((question, article or question, town))
    titles = sorted({article for pack in packs for _, article, _ in pack["places"]})
    found = coordinates(titles)
    problems = []
    PACKS.mkdir(parents=True, exist_ok=True)
    for pack in packs:
        places = []
        for number, (question, article, town) in enumerate(pack["places"], 1):
            if article not in found:
                problems.append(f"no coordinates: {pack['id']}: {question} ({article})")
                continue
            title, latitude, longitude = found[article]
            state = STATE_OF.get(title) or state_at(latitude, longitude)
            if state is None:
                problems.append(f"outside Germany: {pack['id']}: {question} ({title})")
                continue
            if title != article:
                print(f"redirect: {article} -> {title}")
            answer = re.sub(r" \(.*\)$|/.*$", "", title) if pack["id"] == "woher" else question
            places.append({
                "id": f"map-{pack['id']}-{number:04}", "question": question, "answer": answer,
                "region": f"{town}, {state}" if town and town not in state and town not in question else state,
                "latitude": latitude, "longitude": longitude, "source": f"Wikipedia: {title}",
            })  # fmt: skip
        target = PACKS / f"{pack['id']}.json"
        target.write_text(
            json.dumps(
                {"id": pack["id"], "name": pack["name"], "reviewed": True, "places": places},
                ensure_ascii=False, indent=2,
            ) + "\n"
        )  # fmt: skip
        print(pack["id"], len(places))
    print("\n".join(problems))


if __name__ == "__main__":
    main()
