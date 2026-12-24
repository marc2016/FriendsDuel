"""Draws the posters of the game "Filmplakate" and saves them where the server reads them.

python3 scripts/posters/draw.py                draws every poster (needs Pillow)
python3 scripts/posters/draw.py --sheet x.png  puts them all side by side on one picture
"""
import json
import sys
from importlib import import_module
from pathlib import Path

from PIL import Image

from kit import H, W

RESOURCES = Path(__file__).parents[2] / "server/src/main/resources/posters"
PACKS = [f"pack{number}" for number in range(6)]


def posters():
    return {name: draw().im for pack in PACKS for name, draw in import_module(pack).PACK}


def save(drawn):
    folder = RESOURCES / "images"
    folder.mkdir(exist_ok=True)
    for name, image in drawn.items():
        image.save(folder / f"{name}.png")


def save_sheet(drawn, target, scale=2, columns=10, gap=8):
    width, height = W * scale + gap, H * scale + gap
    rows = -(-len(drawn) // columns)
    sheet = Image.new("RGB", (columns * width + gap, rows * height + gap), "#0b0716")
    for index, image in enumerate(drawn.values()):
        place = (gap + index % columns * width, gap + index // columns * height)
        sheet.paste(image.resize((W * scale, H * scale), Image.NEAREST), place)
    sheet.save(target)


if __name__ == "__main__":
    drawn = posters()
    listed = {movie["image"] for movie in json.loads((RESOURCES / "movies.json").read_text("utf-8"))}
    if listed != set(drawn):
        sys.exit(f"movies.json and the drawings differ: {sorted(listed ^ set(drawn))}")
    if sys.argv[1:2] == ["--sheet"]:
        save_sheet(drawn, sys.argv[2])
    else:
        save(drawn)
