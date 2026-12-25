"""Pixel toolkit: every poster is drawn on a 100 x 150 grid and enlarged without smoothing."""
import random
from math import cos, sin, pi
from PIL import Image, ImageDraw

W, H = 100, 150
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def rgb(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


class Poster:
    def __init__(self, seed=1):
        self.im = Image.new("RGB", (W, H))
        self.d = ImageDraw.Draw(self.im)
        self.d.fontmode = "1"
        self.r = random.Random(seed)

    def sky(self, colours, y0=0, y1=H, x0=0, x1=W):
        n = len(colours) - 1
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - y0 - 1) * n
            i = min(int(t), n - 1)
            for x in range(x0, x1):
                on = (t - i) > (BAYER[y % 4][x % 4] + .5) / 16
                self.dot(x, y, colours[i + 1] if on else colours[i])

        if x0 == 0 and x1 == W:  # no black gap below: the last colour runs on
            for y in range(y1, H):
                for x in range(W):
                    if self.im.getpixel((x, y)) == (0, 0, 0):
                        self.dot(x, y, colours[-1])

    def glow(self, cx, cy, r, colour, strength=1.0, flat=1.0):
        for y in range(H):
            for x in range(W):
                q = (((x - cx) ** 2 + ((y - cy) / flat) ** 2) ** .5) / r
                if q < 1 and (1 - q) * strength > (BAYER[y % 4][x % 4] + .5) / 16:
                    self.dot(x, y, colour)

    def dot(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.im.putpixel((int(x), int(y)), rgb(c))

    def rect(self, x, y, w, h, c):
        self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)

    def poly(self, pts, c):
        self.d.polygon(pts, fill=c)

    def oval(self, cx, cy, rx, ry, c, outline=None, width=1):
        self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=c, outline=outline, width=width)

    def line(self, pts, c, w=1):
        self.d.line(pts, fill=c, width=w)

    def sprite(self, x, y, rows, colours, flip=False):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch in colours:
                    self.dot(x + i, y + j, colours[ch])

    def stars(self, n, y1, colours=("#ffffff", "#9ad8ff", "#cfc8e8")):
        for _ in range(n):
            self.dot(self.r.randrange(W), self.r.randrange(y1), self.r.choice(colours))

    def shade(self, pts, c, density=8):
        """Dithered shadow or light inside a polygon."""
        m = Image.new("1", (W, H))
        ImageDraw.Draw(m).polygon(pts, fill=1)
        for y in range(H):
            for x in range(W):
                if m.getpixel((x, y)) and BAYER[y % 4][x % 4] < density:
                    self.dot(x, y, c)
