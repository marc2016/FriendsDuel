#!/usr/bin/env python3
"""Proposes a Wikimedia Commons file with author and licence for every Bildzoom entry.

For each entry without `image.file`, it takes the main image of the German Wikipedia article in
`image.article`, reads its licence from Commons and keeps it only under an allowed licence
(public domain, CC0, CC BY, CC BY-SA). Entries without such a file get `image.missing`.
Usage: scripts/bildzoom-commons.py openspec/changes/add-picture-zoom-round/inhaltspakete/*.json
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request

UA = "FriendsDuel/1.0 (https://github.com/marc2016/FriendsDuel; picture zoom catalog script)"
ALLOWED = [
    re.compile(r"^(public domain|gemeinfrei|pd)([ -].*)?$"),
    re.compile(r"^cc0( 1\.0)?( universal)?$"),
    re.compile(r"^cc[ -]by(-sa)?( \d\.\d)?( [a-z]{2,3})?$"),
]
READABLE = {"image/jpeg", "image/png", "image/svg+xml", "image/gif", "image/tiff"}
MIN_WIDTH = 500


def get(url, params):
    query = urllib.parse.urlencode({**params, "format": "json", "formatversion": "2"})
    for attempt in range(12):
        request = urllib.request.Request(f"{url}?{query}", headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            time.sleep(int(error.headers.get("retry-after", "3")) + attempt * 2)
    raise RuntimeError("Still rate limited")


def main_images(articles):
    found = {}
    for start in range(0, len(articles), 50):
        batch = articles[start : start + 50]
        answer = get(
            "https://de.wikipedia.org/w/api.php",
            {"action": "query", "prop": "pageimages", "piprop": "name", "redirects": 1,
             "titles": "|".join(batch)},
        )["query"]
        renamed = {}
        for kind in ("normalized", "redirects"):
            for step in answer.get(kind, []):
                renamed[step["to"]] = step["from"]
        for page in answer.get("pages", []):
            title = page["title"]
            original = title
            while original in renamed:
                original = renamed[original]
            if "pageimage" in page:
                found[original] = page["pageimage"]
        time.sleep(1)
    return found


def plain(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text or "")).strip() or None


def file_infos(files):
    infos = {}
    for start in range(0, len(files), 50):
        batch = files[start : start + 50]
        answer = get(
            "https://commons.wikimedia.org/w/api.php",
            {"action": "query", "prop": "imageinfo", "iiprop": "extmetadata|size|mime",
             "titles": "|".join("File:" + name for name in batch)},
        )["query"]
        renamed = {step["to"]: step["from"] for step in answer.get("normalized", [])}
        for page in answer.get("pages", []):
            if "imageinfo" not in page:
                continue
            info = page["imageinfo"][0]
            meta = info.get("extmetadata", {})
            title = renamed.get(page["title"], page["title"])
            infos[title.removeprefix("File:")] = {
                "licence": plain(meta.get("LicenseShortName", {}).get("value")),
                "licenceUrl": plain(meta.get("LicenseUrl", {}).get("value")),
                "author": plain(meta.get("Artist", {}).get("value")),
                "mime": info.get("mime"),
                "width": info.get("width", 0),
            }
        time.sleep(1)
    return infos


def allowed(licence):
    name = (licence or "").strip().lower()
    return any(pattern.match(name) for pattern in ALLOWED)


def problem_of(info):
    if info is None:
        return "Datei nicht auf Commons"
    if not allowed(info["licence"]):
        return f"Lizenz nicht erlaubt: {info['licence']}"
    if info["mime"] not in READABLE:
        return f"Format {info['mime']}"
    if info["mime"] != "image/svg+xml" and info["width"] < MIN_WIDTH:
        return f"zu klein ({info['width']} px)"
    if info["licence"].lower().startswith("cc ") and not info["licenceUrl"]:
        return "Verweis auf Lizenztext fehlt"
    return None


def fill(path):
    pack = json.load(open(path, encoding="utf-8"))
    todo = [p for p in pack["pictures"] if not p["image"].get("file")]
    articles = sorted({p["image"]["article"] for p in todo})
    images = main_images(articles)
    infos = file_infos(sorted(set(images.values())))
    for picture in todo:
        image = picture["image"]
        file = images.get(image["article"])
        if file is None:
            image["missing"] = "Artikel ohne Hauptbild"
            continue
        info = infos.get(file.replace("_", " ")) or infos.get(file)
        problem = problem_of(info)
        if problem:
            image["missing"] = f"{file}: {problem}"
            continue
        image.pop("missing", None)
        image.update(
            file=file.replace("_", " "),
            author=info["author"],
            licence=info["licence"],
            licenceUrl=info["licenceUrl"],
        )
    with open(path, "w", encoding="utf-8") as out:
        json.dump(pack, out, ensure_ascii=False, indent=2)
        out.write("\n")
    filled = sum(1 for p in pack["pictures"] if p["image"].get("file"))
    print(f"{path}: {filled} von {len(pack['pictures'])} mit Bild")


if __name__ == "__main__":
    for argument in sys.argv[1:]:
        fill(argument)
