"""Science fiction, fantasy and heroes."""
from math import cos, sin, pi
from kit import BAYER, Poster, W, H
from props import *


def ball(p, x, y, rx, ry, tones, lx=-.45, ly=-.5):
    """Oval that is lit from one side; tones run from light to dark."""
    n = len(tones) - 1
    for j in range(int(y - ry), int(y + ry) + 2):
        for i in range(int(x - rx), int(x + rx) + 2):
            u, v = (i - x) / rx, (j - y) / ry
            if u * u + v * v <= 1:
                t = min(.999, ((u - lx) ** 2 + (v - ly) ** 2) ** .5 / 1.6) * n
                p.dot(i, j, tones[int(t) + (t % 1 > (BAYER[j % 4][i % 4] + .5) / 16)])


def ring(p, x, y, r0, r1, a0, a1, c, flat=1.0):
    """Piece of a ring between two angles in degrees."""
    steps = max(2, int(abs(a1 - a0) / 6))
    a = [(a0 + (a1 - a0) * i / steps) * pi / 180 for i in range(steps + 1)]
    p.poly([(x + r1 * cos(q), y + r1 * flat * sin(q)) for q in a] + [(x + r0 * cos(q), y + r0 * flat * sin(q)) for q in reversed(a)], c)


def stargate():
    p = Poster(121)
    p.sky(["#1a1038", "#5a2a5a", "#c8603a", "#ffb85a", "#ffe8a8"], 0, 104); p.stars(40, 34)
    ball(p, 14, 16, 8, 8, ["#fff6e0", "#e8c8a8", "#a87a7a"]); ball(p, 86, 12, 5, 5, ["#ffe0d0", "#c88a8a"]); ball(p, 93, 27, 3, 3, ["#ffffff", "#c8a8b8"])
    # pyramid, a ship of the gods comes down on it
    p.poly([(50, 44), (-4, 104), (104, 104)], "#c87a3a"); p.poly([(50, 44), (104, 104), (62, 104)], "#8a4a2a")
    for y in range(52, 104, 6):
        p.line([(50 - (y - 44) * .9, y), (50 + (y - 44) * .2, y)], "#a8602e")
    p.poly([(50, 5), (34, 23), (66, 23)], "#4a4a62"); p.poly([(50, 5), (66, 23), (55, 23)], "#2a2a40"); p.poly([(30, 23), (70, 23), (64, 28), (36, 28)], "#c89a4a"); p.poly([(33, 24), (28, 34), (36, 28)], "#8a6434"); p.poly([(67, 24), (72, 34), (64, 28)], "#5a3c24")
    p.sky(["#e8a04e", "#c87a34", "#8a4a22"], 98, H)
    # the ring with its water of light
    x, y = 50, 74
    p.oval(x, y, 39, 39, "#2a2c3a"); p.oval(x, y, 37, 37, "#8a8c9a"); p.oval(x, y, 34, 34, "#5a5c6e"); p.oval(x, y, 28, 28, "#9a9cac"); p.oval(x, y, 26, 26, "#0a3a8a")
    for j in range(y - 26, y + 27):
        for i in range(x - 26, x + 27):
            q = ((i - x) ** 2 + (j - y) ** 2) ** .5
            if q <= 25:
                v = .5 + .5 * sin(q * .95 + 1.6 * sin(i * .21) + 1.2 * cos(j * .27)) - q / 60
                p.dot(i, j, "#eafcff" if v > .82 else "#7adcff" if v > .55 + BAYER[j % 4][i % 4] / 80 else "#2a9af0" if v > .15 else "#1a62c8")
    p.glow(x, y, 15, "#ffffff", .6)
    for k in range(36):  # signs like constellations
        a = (k * 10 + 5) * pi / 180; gx, gy = x + 31 * cos(a), y + 31 * sin(a)
        p.dot(round(gx), round(gy), "#e0e2ee"); p.dot(round(gx + (k % 3) - 1), round(gy + (k % 2) * 2 - 1), "#c4c6d4")
        p.line([(x + 28.5 * cos(a + .087), y + 28.5 * sin(a + .087)), (x + 33 * cos(a + .087), y + 33 * sin(a + .087))], "#3a3c4e")
    for k in range(9):
        a = -90 + k * 40; r = a * pi / 180
        if 65 < a % 360 < 115:
            continue
        ring(p, x, y, 32, 41, a - 7, a + 7, "#4a3a3a"); ring(p, x, y, 33, 40, a - 5, a + 5, "#c8a868"); ring(p, x, y, 34, 38, a - 3, a + 3, "#ff6a1e")
        p.dot(round(x + 36 * cos(r)), round(y + 36 * sin(r)), "#fff0a0")
    # steps with the glow on them
    for i in range(6):
        w = 21 + i * 4
        p.rect(x - w, 107 + i * 5, w * 2, 2, "#ffd890"); p.rect(x - w, 109 + i * 5, w * 2, 3, "#b06a34")
    p.shade([(34, 107), (66, 107), (78, 137), (22, 137)], "#7adcff", 6)
    # scholar with a book and three men in berets, seen from behind
    for q, yy, hh, c in ((30, 135, 27, "#2a3428"), (70, 135, 27, "#2a3428"), (84, 143, 31, "#1e2620")):
        person(p, q, yy, hh, c, la=(-.17, -.45), ra=(.17, -.45), w=4); p.rect(round(q - hh * .12), round(yy - hh * .78), round(hh * .24) + 1, 9, "#4a5a3a"); p.oval(q, yy - hh * .88, 2.5, 3, "#c8906a"); p.oval(q + 1, yy - hh * .96, 4, 2, "#141a18")
    person(p, 50, 141, 32, "#c8b48a", la=(-.24, -.5), ra=(.18, -.42), w=5); p.poly([(44, 116), (56, 116), (57, 131), (43, 131)], "#d8c8a0"); p.shade([(51, 116), (57, 116), (58, 131), (52, 131)], "#8a7450", 9); p.oval(50, 112, 4, 5, "#c88a4e"); p.oval(50, 113, 4, 4, "#a8682e"); p.rect(37, 122, 7, 9, "#7a3a24"); p.rect(38, 123, 5, 7, "#a8543a"); p.line([(50, 118), (57, 129)], "#6a4a2a")
    # jackal and falcon keep watch
    for s, q in ((1, 9), (-1, 91)):
        p.poly([(q - 10, 150), (q - 8, 126), (q + 8, 126), (q + 10, 150)], "#14121e"); p.poly([(q - 6, 128), (q - 7, 112), (q - 4, 103), (q + 4, 103), (q + 7, 112), (q + 6, 128)], "#1e1c2c")
        for w in range(108, 128, 4):
            p.line([(q - 6, w), (q - 3, w)], "#d8a83a"); p.line([(q + 3, w), (q + 6, w)], "#2a8ac8")
    for f in (lambda q: q, lambda q: 99 - q):
        p.poly([(f(a), b) for a, b in ((4, 104), (3, 92), (8, 98), (12, 92), (13, 103), (23, 109), (23, 112), (11, 113), (5, 110))], "#14121e"); p.line([(f(4), 95), (f(6), 101)], "#d8a83a"); p.line([(f(12), 105), (f(14), 106)], "#ffe14a", 2); p.line([(f(13), 111), (f(22), 111)], "#d8a83a")
    for q in (9, 91):
        p.rect(q - 8, 131, 17, 2, "#d8a83a"); p.rect(q - 2, 134, 5, 5, "#2a8ac8"); p.rect(q - 9, 142, 19, 2, "#d8a83a")
    return p


def star_trek():
    p = Poster(122)
    p.sky(["#04040f", "#0c1236", "#1e1a5a"], 0, H); p.stars(90, 140)
    # the cloud from space, ring behind ring, with an old probe in its heart
    cx, cy = 52, 44
    for r, c, s in ((56, "#2a2a9a", .75), (44, "#4a3ad0", .8), (33, "#7a5cf0", .85), (22, "#5ad0ff", .9), (13, "#ffffff", 1)):
        p.glow(cx, cy, r, c, s, .8)
    for k in range(18):
        a = k * 20
        for r0, r1, n, o, c, s in ((24, 26, 11, 0, "#c8f4ff", 1), (33, 37, 13, 5, "#a88aff", 1), (45, 48, 9, 10, "#5a5ae8", 1)):
            ring(p, cx, cy, r0, r1, a + o, a + o + n, c, .8)
        b = (a + 15) * pi / 180; p.dot(round(cx + 41 * cos(b)), round(cy + 33 * sin(b)), "#8ae8ff"); p.dot(round(cx + 30 * cos(b)), round(cy + 24 * sin(b)), "#ffffff")
    k = "#2a2440"
    p.line([(54, 47), (68, 55)], k, 1); p.line([(50, 47), (38, 56)], k); p.line([(51, 48), (47, 62)], k); p.rect(47, 45, 10, 5, "#e8b84a"); p.rect(47, 48, 10, 2, "#8a5a24"); p.oval(52, 40, 10, 4, "#c8ccdc"); p.oval(52, 39, 8, 3, "#ffffff"); p.line([(48, 39), (52, 33), (56, 39)], k); p.rect(51, 32, 3, 2, k); p.rect(36, 55, 4, 4, "#5a5470"); p.rect(67, 54, 5, 3, "#5a5470")
    # starship on its way in, seen from behind and above
    l, m, d = "#f0f4fc", "#b0bcd4", "#66708e"
    p.poly([(16, 101), (30, 95), (38, 97), (26, 105)], m); p.poly([(18, 103), (26, 105), (38, 98), (37, 101), (27, 108)], d); p.oval(18, 104, 3, 2, "#4ad0ff")
    p.line([(26, 100), (14, 90)], d, 2); p.line([(30, 100), (42, 108)], d, 2)
    p.poly([(2, 92), (24, 82), (28, 84), (6, 95)], l); p.poly([(5, 95), (28, 84), (28, 87), (7, 98)], d); p.poly([(1, 91), (6, 95), (6, 98), (1, 95)], "#ff7a4a"); p.line([(9, 94), (24, 87)], "#5ad8ff")
    p.poly([(28, 112), (50, 100), (54, 102), (33, 115)], l); p.poly([(33, 115), (54, 102), (54, 105), (34, 118)], d); p.poly([(27, 111), (33, 115), (33, 118), (27, 114)], "#ff7a4a"); p.line([(36, 114), (51, 105)], "#5ad8ff")
    p.poly([(32, 95), (44, 87), (48, 91), (36, 98)], m)
    p.oval(54, 84, 22, 10, d); p.oval(54, 82, 22, 10, m); p.oval(53, 81, 20, 8, l); p.oval(54, 80, 9, 4, m); p.oval(54, 79, 7, 3, l); p.oval(54, 77, 3, 2, "#ffffff"); p.oval(54, 77, 1, 1, "#5ad8ff")
    for a in range(0, 360, 45):
        p.line([(54 + 11 * cos(a * pi / 180), 81 + 4.6 * sin(a * pi / 180)), (54 + 19 * cos(a * pi / 180), 81 + 7.6 * sin(a * pi / 180))], "#ccd6e8")
    for i in range(38, 72, 4):
        p.dot(i, 90 + (1 if 44 < i < 64 else 0), "#ffe98a")
    # greeting hand, uniform sleeve, and a pointed ear
    s, sd, sl = "#e8b48a", "#b87a58", "#ffd8b0"
    p.glow(76, 118, 26, "#4a6af0", .5)
    p.poly([(64, 150), (66, 136), (86, 136), (89, 150)], "#4a7ab8"); p.shade([(78, 136), (86, 136), (89, 150), (80, 150)], "#2a4a80", 9); p.rect(65, 138, 22, 1, "#ffcf4a"); p.rect(65, 141, 22, 1, "#ffcf4a")
    p.poly([(67, 137), (65, 120), (87, 120), (85, 137)], s); p.shade([(80, 118), (88, 118), (86, 137), (80, 137)], sd, 8)
    for x0, x1, yt in ((67, 60, 98), (72, 66, 94), (80, 86, 94), (85, 92, 98)):
        p.line([(x0, 124), (x1, yt)], sd, 6); p.line([(x0 - .5, 124), (x1 - .5, yt)], s, 5); p.oval(x1 - .5, yt, 2, 2, sl)
    p.line([(67, 134), (58, 125), (55, 117)], s, 5); p.oval(55, 117, 2, 2, sl); p.line([(69, 126), (76, 130), (84, 126)], sd); p.line([(73, 134), (78, 124)], sd)
    p.poly([(2, 150), (6, 140), (18, 136), (34, 138), (42, 150)], "#4a7ab8"); p.line([(19, 137), (24, 143), (32, 138)], "#ffcf4a"); p.poly([(18, 130), (30, 130), (31, 139), (24, 142), (18, 138)], sd); p.poly([(13, 122), (14, 114), (34, 112), (37, 118), (36, 122), (40, 128), (37, 129), (37, 134), (32, 137), (22, 136), (16, 132)], s); p.poly([(11, 128), (10, 114), (16, 107), (28, 106), (36, 110), (37, 116), (30, 116), (25, 117), (24, 123), (20, 130), (15, 133)], "#14121e"); p.line([(14, 112), (24, 109)], "#3a4a7a")
    p.poly([(18, 130), (17, 121), (15, 113), (22, 118), (24, 126), (21, 131)], s); p.line([(19, 120), (21, 127)], sd); p.line([(28, 118), (35, 116)], "#14121e"); p.rect(31, 120, 3, 2, "#ffffff"); p.dot(33, 120, INK); p.dot(33, 121, INK); p.line([(33, 133), (37, 132)], "#8a4a3a")
    return p


def fifth_element():
    p = Poster(123)
    p.sky(["#8ad0e8", "#c8e4d8", "#f0d8a0", "#c88a5a", "#6a3a4a"], 0, H)
    # canyon of towers
    for x0, x1, x2, x3, c, d in ((24, 38, 38, 30, "#a8a0a8", "#b8b0b0"), (62, 76, 70, 62, "#a8a0a8", "#988ca0")):
        p.poly([(x0, 0), (x1, 0), (x2, 150), (x3, 150)], c)
    for s in (0, 1):
        f = (lambda x: 99 - x) if s else (lambda x: x)
        p.poly([(f(0), 0), (f(26), 0), (f(33), 150), (f(0), 150)], "#5a4a62" if s else "#7a6070"); p.poly([(f(26), 0), (f(31), 0), (f(36), 150), (f(33), 150)], "#3a2e48" if s else "#4a3a54")
        for y in range(3, 150, 8):
            p.line([(f(0), y + 5), (f(26 + y * .05), y + 5)], "#4a3a52" if s else "#5e4a5c")
            for x in range(2, 25, 5):
                if p.r.random() < .7:
                    p.rect(f(x) - s, y, 2, 3, p.r.choice(["#ffe98a", "#ffc85a", "#8ae0f0", "#ffffff"]))
        for y in (30, 78, 112):
            p.rect(f(27) - (8 if s else 0), y + s * 10, 9, 3, "#c8504a"); p.rect(f(27) - (8 if s else 0), y + 3 + s * 10, 9, 1, "#6a2a34")
    # lanes of flying cars
    for y, n in ((100, 4), (108, 3)):
        for i in range(n):
            x = 34 + i * 8 + (y * 3) % 5; c = p.r.choice(["#e8503a", "#3a8ac8", "#5cb84e", "#f0f0e8", "#b77bff"])
            p.rect(x, y, 6, 2, c); p.rect(x + 1, y - 1, 3, 1, "#d8f4ff"); p.dot(x, y + 1, "#ffffff"); p.dot(x + 5, y + 1, "#ff3b2e"); p.rect(x + 1, y + 2, 4, 1, "#7adcff")
    # woman with orange hair dives down from a ledge
    s, o, w = "#f4c8a0", "#ff6a1e", "#ffffff"
    p.rect(0, 30, 31, 3, "#c8b0a8"); p.rect(0, 33, 31, 2, "#4a3a4a")
    p.line([(48, 27), (43, 17), (40, 9)], s, 4); p.line([(54, 27), (59, 18), (66, 14)], s, 4); p.line([(43, 17), (42, 13)], w, 4); p.line([(58, 19), (61, 17)], w, 4); p.rect(38, 6, 4, 4, "#2a2434"); p.rect(65, 12, 4, 4, "#2a2434")
    p.line([(47, 38), (38, 32), (30, 35)], s, 3); p.line([(55, 38), (64, 33), (72, 36)], s, 3); p.poly([(46, 26), (56, 26), (56, 42), (46, 42)], s)
    for y in (27, 31, 36, 40):
        p.line([(46, y + 1), (56, y)], w, 2)
    p.line([(47, 31), (55, 37)], w, 2); p.oval(51, 48, 5, 5, s); p.poly([(45, 47), (43, 52), (45, 57), (48, 55), (50, 59), (53, 55), (57, 58), (57, 53), (59, 49), (56, 47), (54, 51), (48, 51)], o); p.line([(48, 53), (50, 57)], "#ffb05a"); p.dot(49, 47, "#1f7a8a"); p.dot(53, 47, "#1f7a8a"); p.line([(50, 45), (52, 45)], "#c8303e")
    # yellow taxi without wheels
    y, yd = "#ffc81e", "#c8861e"
    p.glow(48, 95, 24, "#7adcff", .7, .4)
    p.poly([(16, 84), (20, 77), (34, 74), (72, 73), (84, 77), (86, 88), (80, 92), (20, 92), (15, 90)], y); p.poly([(15, 87), (86, 85), (86, 88), (80, 92), (20, 92), (15, 90)], yd); p.poly([(31, 75), (38, 65), (62, 64), (72, 74)], y); p.poly([(34, 75), (40, 67), (49, 67), (49, 75)], "#2a4a6a"); p.poly([(52, 75), (52, 67), (61, 66), (68, 74)], "#2a4a6a"); p.line([(36, 74), (41, 68)], "#9ae4ff"); p.rect(46, 61, 9, 3, "#ffffff"); p.rect(47, 62, 7, 1, "#ff8a2e")
    p.oval(44, 72, 2, 3, "#f0c09a"); p.rect(42, 68, 5, 2, "#ffe89a"); p.rect(41, 74, 7, 2, "#ff7a1e")
    for i in range(16):
        p.rect(20 + i * 4, 80 + (i % 2) * 2, 2, 2, INK); p.rect(22 + i * 4, 82 - (i % 2) * 2, 0 or 1, 2, INK)
    p.rect(15, 82, 4, 3, "#fff6c8"); p.rect(84, 80, 2, 5, "#ff3b2e"); p.rect(28, 92, 12, 3, "#4a4458"); p.rect(64, 92, 12, 3, "#4a4458"); p.rect(29, 95, 10, 1, "#c8f8ff"); p.rect(65, 95, 10, 1, "#c8f8ff"); p.line([(51, 76), (51, 91)], yd)
    # four stones: fire, water, earth and wind
    for x, yy, c, n in ((38, 143, "#ff5a2e", 0), (50, 146, "#3aa8f0", 1), (62, 146, "#5cb84e", 2), (74, 143, "#f0e8c8", 3)):
        p.glow(x, 114, 9, c, .6); p.poly([(x - 5, 150), (x - 5, 122), (x, 118), (x + 5, 122), (x + 5, 150)], "#d8b884"); p.poly([(x + 2, 150), (x + 2, 120), (x + 5, 122), (x + 5, 150)], "#96683e"); p.line([(x - 4, 126), (x + 4, 126)], "#7a5030"); p.line([(x - 4, 145), (x + 4, 145)], "#7a5030")
        for q in range(3):
            for v in (-2, 0, 2):
                yy2 = 131 + q * 4
                if n == 0: p.dot(x + v, yy2 - (2 if v == 0 else 0), "#a8301e"); p.dot(x + v, yy2 - 1, "#a8301e")
                elif n == 1: p.line([(x - 3, yy2), (x - 1, yy2 - 1), (x + 1, yy2), (x + 3, yy2 - 1)], "#1f5a9a")
                elif n == 2: p.line([(x - 3, yy2), (x + 3, yy2)], "#2f6a2e")
                else: p.line([(x - 3 + q, yy2), (x + 1 + q, yy2 - 2)], "#6a5a8a")
        p.oval(x, 115, 2, 4, c); p.oval(x, 116, 1, 2, "#ffffff")
    # blue singer
    b, bl, bd = "#4a9ae8", "#a8dcff", "#2a5ab0"
    p.poly([(2, 150), (6, 124), (12, 117), (20, 117), (26, 124), (30, 150)], bd); p.poly([(8, 124), (13, 118), (19, 118), (24, 124), (21, 134), (11, 134)], b); p.oval(16, 107, 6, 8, b); p.oval(14, 105, 3, 5, bl); p.oval(16, 97, 9, 5, b); p.oval(14, 95, 5, 2, bl)
    for q, e in ((8, 1), (24, 32)):
        p.line([(q, 97), (q + (e - q) * .6, 106), (e, 120), (e + (2 if e < 9 else -2), 132)], b, 3); p.line([(q, 96), (q + (e - q) * .6, 105), (e, 119)], bl)
    p.line([(13, 107), (14, 107)], INK); p.line([(18, 107), (19, 107)], INK); p.oval(16, 112, 2, 1, "#1a2a6a"); p.line([(10, 136), (8, 149)], bl); p.line([(20, 136), (23, 149)], bl)
    return p


def jumanji():
    p = Poster(124)
    p.sky(["#3a2a4a", "#6a3e4e", "#8a5648"], 0, 96)
    for x in range(3, 100, 8):
        p.rect(x, 0, 2, 78, "#7a4a4e" if x % 16 else "#5e3a46")
    p.rect(0, 0, W, 4, "#c89a6a")
    # hole in the wall, jungle light behind it
    p.poly([(16, 88), (10, 62), (17, 44), (14, 28), (28, 20), (38, 10), (54, 15), (68, 9), (76, 22), (90, 32), (85, 50), (92, 66), (86, 88)], "#2a1a24"); p.poly([(19, 88), (14, 62), (21, 45), (18, 30), (30, 23), (40, 14), (54, 19), (67, 13), (74, 25), (86, 34), (81, 50), (88, 66), (83, 88)], "#d8e87a"); p.glow(50, 40, 40, "#fff8c8", .8)
    for x, s in ((22, 1), (80, -1), (30, 1), (72, -1)):
        for i in range(4):
            p.line([(x, 88), (x + s * (2 + i), 60 - i * 6), (x + s * (9 + i), 52 - i * 7)], "#3f9a3e" if i % 2 else "#2a7a3a", 2)
    # elephant breaks through
    g, gl, gd = "#8a8498", "#b8b2c4", "#565068"
    p.oval(50, 54, 25, 27, gd); p.poly([(33, 60), (67, 60), (71, 92), (29, 92)], g); p.rect(41, 72, 18, 20, gd)
    for s in (-1, 1):
        p.poly([(50 + s * 11, 34), (50 + s * 26, 28), (50 + s * 34, 40), (50 + s * 31, 56), (50 + s * 20, 62), (50 + s * 11, 54)], g); p.poly([(50 + s * 14, 38), (50 + s * 25, 33), (50 + s * 30, 42), (50 + s * 27, 53), (50 + s * 19, 57)], "#b8909c"); p.line([(50 + s * 26, 28), (50 + s * 34, 40), (50 + s * 31, 56)], gl)
    ball(p, 50, 43, 15, 17, [gl, g, gd], -.2, -.6)
    p.line([(50, 50), (50, 62), (47, 72), (40, 76), (36, 72)], gd, 9); p.line([(49, 50), (49, 62), (46, 71), (40, 74), (36, 71)], g, 7)
    for q in range(52, 72, 4):
        p.line([(47, q), (52, q)], gd)
    for s in (-1, 1):
        p.line([(50 + s * 8, 56), (50 + s * 12, 66), (50 + s * 18, 69)], "#fff6dc", 3); p.oval(50 + s * 8, 43, 2, 2, "#ffffff"); p.dot(50 + s * 8, 43, INK); p.line([(50 + s * 5, 40), (50 + s * 11, 38)], gd)
    for x, y in ((12, 82), (22, 88), (88, 80), (78, 88), (66, 84), (32, 90)):
        p.poly([(x - 4, y), (x, y - 4), (x + 5, y - 1), (x + 2, y + 4)], "#a8685a"); p.line([(x - 4, y), (x, y - 4), (x + 5, y - 1)], "#d89a80")
    # creepers with flowers, monkey on the lamp
    for pts in ([(4, 0), (8, 18), (3, 36), (9, 54), (5, 74)], [(95, 0), (91, 16), (97, 34), (92, 52), (96, 72)], [(24, 0), (30, 8), (46, 4), (62, 9), (76, 3)]):
        p.line(pts, "#1f6a34", 2)
        for (x, y), (u, v) in zip(pts, pts[1:]):
            for q in (.2, .5, .8):
                a, b = x + (u - x) * q, y + (v - y) * q; p.oval(a + 2, b, 3, 1.4, "#4ab84a"); p.oval(a - 3, b + 3, 3, 1.4, "#2f8a3e")
    for x, y in ((7, 26), (93, 40), (52, 7)):
        p.oval(x, y, 4, 3, "#b03ad8"); p.oval(x, y, 2, 1, "#ffd23f")
    def monkey(x, y, s):
        m = "#7a4a2a"
        p.line([(x + 4 * s, y + 10), (x + 9 * s, y + 8), (x + 9 * s, y + 1)], m, 1); p.oval(x, y + 8, 4, 5, m); p.oval(x, y, 4, 4, m); p.oval(x - 4, y, 1.6, 1.6, "#e8b890"); p.oval(x + 4, y, 1.6, 1.6, "#e8b890"); p.oval(x, y + 1, 3, 2.4, "#f0c8a0"); p.dot(x - 1, y, INK); p.dot(x + 1, y, INK); p.line([(x - 1, y + 2), (x + 1, y + 2)], "#8a2a24"); p.line([(x - 3 * s, y + 6), (x - 8 * s, y - 1)], m, 2); p.line([(x - 1, y + 12), (x - 4, y + 14)], m, 2); p.line([(x + 1, y + 12), (x + 4, y + 14)], m, 2)
    # floor and the board game, glowing
    p.sky(["#a8643a", "#7a4028", "#4a2420"], 92, H)
    for y in (98, 107, 119, 134):
        p.line([(0, y), (100, y)], "#6a3622")
    monkey(10, 90, 1); monkey(90, 92, -1)
    p.glow(50, 118, 44, "#6af08a", .6, .8)
    p.poly([(20, 104), (80, 104), (96, 138), (4, 138)], "#5a2e1a"); p.poly([(4, 138), (96, 138), (96, 145), (4, 145)], "#3a1a12"); p.line([(4, 138), (96, 138)], "#c8864a"); p.poly([(23, 106), (77, 106), (90, 135), (10, 135)], "#d8a860"); p.line([(23, 106), (77, 106), (90, 135), (10, 135), (23, 106)], "#8a5a2a")
    # winding tracks of fields towards the green eye
    for pts in ([(16, 132), (22, 124), (34, 128), (38, 121)], [(84, 132), (78, 124), (66, 128), (62, 121)], [(26, 109), (24, 116), (36, 113), (42, 116)], [(74, 109), (76, 116), (64, 113), (58, 116)]):
        for (x, y), (u, v) in zip(pts, pts[1:]):
            for q in range(4):
                a, b = round(x + (u - x) * q / 4), round(y + (v - y) * q / 4); p.rect(a - 1, b - 1, 3, 2, "#fff0c8" if q % 2 else "#a83a24")
    p.oval(50, 119, 14, 10, "#7a4a1e"); p.oval(50, 119, 12, 8, "#e8b84a"); ball(p, 50, 118, 10, 8, ["#eaffd8", "#5cf07a", "#1f9a4a", "#0c4a2a"]); p.line([(45, 114), (48, 112)], "#ffffff", 2); p.line([(46, 120), (50, 117), (54, 121)], "#d8ffc8")
    for x, y, c in ((17, 130, "#f0f0f8"), (82, 130, "#c84a3a"), (28, 108, "#3a3a4e"), (73, 108, "#4a8ac8")):
        p.oval(x, y + 2, 3, 1.5, INK); p.poly([(x - 2, y + 1), (x + 2, y + 1), (x + 1, y - 5), (x - 1, y - 5)], c); p.oval(x, y - 6, 2, 2, c)
    # dice in the air, helmet of the hunter
    for x, y, n in ((34, 95, 3), (62, 97, 5)):
        p.poly([(x - 6, y - 2), (x + 3, y - 5), (x + 7, y + 4), (x - 2, y + 7)], "#fff6e0"); p.poly([(x - 2, y + 7), (x + 7, y + 4), (x + 7, y + 6), (x - 2, y + 9)], "#c8a888")
        for u, v in [(0, 1), (-4, -1), (4, 3), (3, -3), (-2, 5)][:n]:
            p.rect(x + u, y + v, 2, 2, "#a8202e")
    return p


def mummy():
    p = Poster(125)
    p.sky(["#2a1420", "#6a2e24", "#b8602a", "#e8a04a", "#ffd88a"], 0, 100)
    # wall of sand with a giant face
    for x, y, r in ((6, 60, 26), (94, 58, 28), (20, 30, 24), (80, 26, 24), (50, 18, 26), (2, 88, 22), (98, 88, 22)):
        ball(p, x, y, r, r * .8, ["#f0b86a", "#d08a44", "#a8602e"], -.2, -.7)
    ball(p, 50, 48, 31, 42, ["#ffe0a0", "#f0b868", "#c88240", "#8a4a24"], -.35, -.5)
    k = "#3a1814"
    for s in (-1, 1):
        p.poly([(50 + s * 5, 40), (50 + s * 9, 35), (50 + s * 20, 34), (50 + s * 22, 40), (50 + s * 14, 44)], k); p.shade([(50 + s * 4, 36), (50 + s * 22, 30), (50 + s * 24, 34), (50 + s * 5, 40)], "#8a4a24", 10); p.oval(50 + s * 13, 39, 2, 2, "#ffb03a"); p.shade([(50 + s * 14, 50), (50 + s * 25, 46), (50 + s * 20, 68), (50 + s * 15, 74)], "#a86030", 9); p.oval(50 + s * 3, 53, 2, 1.4, k)
    p.poly([(47, 38), (53, 38), (56, 54), (44, 54)], "#f0b868"); p.shade([(51, 38), (54, 38), (57, 54), (52, 54)], "#a86030", 9)
    p.poly([(36, 62), (44, 58), (56, 58), (64, 62), (62, 78), (56, 86), (44, 86), (38, 78)], k); p.poly([(39, 63), (45, 60), (55, 60), (61, 63), (59, 66), (41, 66)], "#f8dca8"); p.poly([(43, 82), (57, 82), (55, 85), (45, 85)], "#e0b478")
    for x in range(42, 60, 3):
        p.line([(x, 60), (x, 66)], k)
    for i in range(70):
        x, y = p.r.randrange(W), p.r.randrange(4, 96); p.line([(x, y), (x + p.r.randrange(3, 9), y - 1)], p.r.choice(["#ffe8b0", "#c87a3a", "#f0b060"]))
    # small double-decker in front of the open mouth
    r = "#8a2a24"
    r, c = "#8a2420", "#fff0c8"
    p.poly([(1, 63), (5, 61), (20, 61), (27, 64), (20, 67), (4, 67)], r); p.poly([(20, 62), (26, 54), (30, 54), (28, 65)], r); p.rect(2, 57, 17, 2, c); p.rect(2, 69, 17, 2, c); p.rect(4, 59, 1, 10, "#4a2018"); p.rect(16, 59, 1, 10, "#4a2018"); p.rect(0, 58, 1, 12, "#ffffff"); p.oval(12, 60, 2, 2, "#4a2018"); p.line([(5, 63), (24, 63)], "#e0584a"); p.oval(8, 73, 1.5, 1.5, INK)
    # lost city with columns and a god of the dead
    p.sky(["#e8a850", "#c07a38", "#7a4022"], 98, H)
    for x, h in ((3, 22), (13, 16), (80, 17), (90, 24)):
        p.rect(x, 104 - h, 7, h, "#8a5230"); p.rect(x, 104 - h, 2, h, "#d89a5a"); p.rect(x - 1, 102 - h, 9, 3, "#a8683a"); p.line([(x + 2, 108 - h), (x + 6, 108 - h)], "#5a2e1e"); p.line([(x + 2, 95), (x + 6, 95)], "#5a2e1e")
    # torch in the hand of an adventurer, librarian with a lamp
    person(p, 28, 128, 34, "#5a3a24", la=(-.34, -.86), ra=(.2, -.42), w=5); p.poly([(23, 100), (33, 100), (32, 113), (24, 113)], "#f0e0c0"); p.line([(24, 101), (32, 112)], "#5a3420", 2); p.oval(28, 96, 3, 4, "#e0a878"); p.poly([(24, 96), (24, 91), (30, 90), (33, 94), (31, 97), (30, 93)], "#5a3420"); p.line([(17, 104), (16, 92)], "#4a2a1a", 2); p.glow(16, 87, 11, "#ffd23f", .8); p.poly([(13, 91), (12, 86), (16, 79), (20, 86), (19, 91)], "#ff7a1e"); p.poly([(14, 90), (16, 84), (18, 90)], "#fff0a0")
    person(p, 71, 128, 31, "#1c1828", la=(-.2, -.45), ra=(.2, -.4), skirt=True, w=4); p.poly([(64, 128), (67, 113), (75, 113), (79, 128)], "#1c1828"); p.oval(71, 100, 3, 4, "#f0c8a0"); p.poly([(67, 104), (67, 97), (71, 95), (76, 98), (76, 107), (73, 106), (73, 99)], "#4a2a1c"); p.line([(67, 105), (75, 105)], "#c8a04a")
    # black and golden book with a star lock, scarabs crawl around
    p.shade([(28, 124), (76, 124), (88, 150), (16, 150)], "#4a2218", 6)
    p.poly([(16, 134), (46, 128), (52, 143), (20, 149)], "#1a1622"); p.poly([(20, 149), (52, 143), (52, 147), (21, 150)], "#e8d8b0"); p.line([(16, 134), (46, 128), (52, 143), (20, 149), (16, 134)], "#6a6278"); p.poly([(54, 129), (84, 133), (81, 148), (49, 143)], "#ffc83a"); p.poly([(49, 143), (81, 148), (81, 150), (50, 147)], "#fff2d0"); p.line([(54, 129), (84, 133), (81, 148), (49, 143), (54, 129)], "#a8641a")
    for x, y, c in ((34, 138, "#a8a0b8"), (67, 138, "#a85a14")):
        for a in range(0, 180, 45):
            p.line([(x - 6 * cos(a * pi / 180), y - 4 * sin(a * pi / 180)), (x + 6 * cos(a * pi / 180), y + 4 * sin(a * pi / 180))], c)
        p.oval(x, y, 2, 2, "#3ad0c8")
    for x, y in ((8, 126), (10, 142), (90, 126), (92, 142), (50, 122), (44, 118), (56, 116), (4, 134), (96, 134)):
        for q in (-2, 0, 2):
            p.line([(x - 4, y + q - 1), (x + 4, y + q + 1)], "#1a1018")
        p.oval(x, y, 2, 3, "#1f4a6a"); p.line([(x, y - 2), (x, y + 2)], "#5ac8e0"); p.dot(x - 1, y - 1, "#8af0f0")
    return p


def edward():
    p = Poster(126)
    p.sky(["#1a1e4a", "#4a4a8a", "#9a8ab8", "#e8c0d0"], 0, 92); moon(p, 76, 20, 11, "#f8f4ff", "#d0c8e8")
    for x, y, r in ((88, 34, 15), (12, 14, 14), (54, 40, 12)):
        cloud(p, x, y, r, "#6a68a0", "#4a4a80")
    # dark manor on the hill
    k, k2 = "#1c1a30", "#2c2a48"
    p.poly([(0, 92), (0, 70), (12, 56), (20, 44), (46, 44), (56, 60), (72, 76), (100, 82), (100, 92)], "#3a3e5e"); p.line([(40, 92), (30, 80), (46, 70), (30, 60), (33, 46)], "#8a88a8", 2)
    p.rect(20, 26, 24, 20, k); p.rect(34, 26, 10, 20, k2)
    for x, y, w, h in ((14, 22, 8, 25), (28, 14, 8, 32), (42, 24, 8, 23)):
        p.rect(x, y, w, h, k); p.rect(x + w - 2, y, 2, h, k2); p.poly([(x - 2, y), (x + w + 1, y), (x + w / 2, y - 13)], k); p.line([(x + w / 2, y - 13), (x + w / 2, y - 16)], k)
    p.poly([(20, 26), (24, 20), (40, 20), (44, 26)], k2)
    for x, y in ((17, 28), (31, 21), (45, 31), (25, 32), (38, 32), (31, 32)):
        p.rect(x, y, 2, 4, "#ffd86a")
    # rows of pastel houses
    for x, y, c, r in ((-6, 80, "#ffd8a0", "#d89a6a"), (16, 82, "#a8e8d0", "#5ab09a"), (38, 82, "#ffb0c8", "#d87a9a"), (60, 82, "#a8d4f8", "#6a9ad0"), (82, 80, "#fff0a0", "#d8b85a")):
        p.rect(x, y, 19, 14, c); p.poly([(x - 2, y), (x + 20, y), (x + 16, y - 7), (x + 2, y - 7)], r); p.rect(x + 3, y + 4, 5, 5, "#ffffff"); p.rect(x + 4, y + 5, 3, 3, "#5a88b0"); p.rect(x + 12, y + 5, 4, 9, r); p.dot(x + 15, y + 9, "#ffffff")
    p.sky(["#8ad87a", "#5ab85a", "#2f8a4a"], 95, H); p.poly([(0, 97), (100, 97), (100, 101), (0, 101)], "#c8c4d4")
    # hedges: dinosaur and a big hand
    g, gl, gd = "#2a8a3e", "#6ad05a", "#14582e"
    def leafy(pts, w):
        p.line(pts, gd, w + 2)
        p.line(pts, g, w)
        for (x, y), (u, v) in zip(pts, pts[1:]):
            for _ in range(int(4 + abs(u - x) + abs(v - y))):
                q = p.r.random(); p.dot(round(x + (u - x) * q + p.r.uniform(-w / 2, w / 2)), round(y + (v - y) * q + p.r.uniform(-w / 2, w / 2)), p.r.choice([gl, gl, gd]))
    leafy([(2, 146), (8, 132), (14, 124)], 6); p.oval(16, 128, 9, 10, gd); p.oval(16, 128, 8, 9, g); leafy([(14, 134), (12, 148)], 5); leafy([(20, 134), (22, 148)], 5); leafy([(18, 122), (20, 112), (18, 106), (26, 107)], 7); leafy([(23, 124), (28, 127)], 3); p.poly([(24, 109), (31, 109), (30, 112), (24, 111)], g); p.dot(20, 104, "#ffffff"); p.dot(21, 104, INK)
    for _ in range(40):
        a, r = p.r.uniform(0, 6.3), p.r.uniform(0, 8); p.dot(round(16 + r * cos(a)), round(128 + r * sin(a)), p.r.choice([gl, gd]))
    p.rect(80, 138, 14, 12, gd); leafy([(87, 142), (87, 128)], 13)
    for x, y in ((80, 110), (85, 105), (91, 106), (97, 111)):
        leafy([(87 + (x - 88) * .8, 126), (x, y)], 3)
    leafy([(80, 134), (74, 127), (73, 121)], 3)
    # pale man with wild hair and hands of blades
    s, sd = "#f4ecf0", "#c0b0c8"
    for i in range(22):
        a = (150 + i * 11.5) * pi / 180; r = 14 + (i * 7) % 6; p.poly([(51 + 4 * cos(a + .5), 100 + 4 * sin(a + .5)), (51 + r * cos(a), 99 + r * sin(a)), (51 + 4 * cos(a - .5), 100 + 4 * sin(a - .5))], "#14101e")
    p.oval(51, 98, 11, 10, "#14101e"); p.oval(51, 103, 7, 9, s); p.shade([(53, 97), (59, 97), (58, 110), (53, 112)], sd, 7); p.poly([(43, 98), (45, 93), (57, 93), (59, 98), (54, 96), (51, 99), (48, 96)], "#14101e")
    for x in (48, 54):
        p.oval(x, 102, 2, 2, "#8a7a9a"); p.dot(x, 102, INK); p.line([(x - 2, 99), (x + 2, 98 if x < 50 else 100)], INK)
    p.line([(49, 109), (53, 109)], "#8a4a5e"); p.line([(46, 106), (47, 108)], "#c08a9a"); p.dot(56, 106, "#c08a9a")
    p.poly([(38, 150), (37, 122), (44, 113), (58, 113), (65, 122), (64, 150)], "#1a1826"); p.poly([(48, 113), (54, 113), (51, 118)], s)
    for y in range(120, 150, 6):
        p.line([(42, y), (60, y)], "#4a485e"); p.rect(44, y - 1, 3, 3, "#a8a8c0"); p.rect(56, y - 1, 3, 3, "#a8a8c0")
    p.line([(51, 118), (51, 150)], "#6a688a"); p.line([(39, 122), (32, 134), (38, 138)], "#1a1826", 6); p.line([(63, 122), (70, 134), (64, 138)], "#1a1826", 6)
    for x, m in ((37, -1), (65, 1)):
        for a, l in ((-118, 19), (-98, 22), (-78, 20), (-55, 15), (-150, 11)):
            a = (a if m > 0 else -180 - a) * pi / 180; u, v = x + l * cos(a), 137 + l * sin(a)
            p.line([(x, 137), (u, v)], "#6a7490", 3); p.line([(x, 136), (u, v)], "#e8f0ff", 1)
        p.oval(x, 138, 4, 3, "#3a384e"); p.dot(x, 138, "#e8f0ff")
    for _ in range(70):
        x, y = p.r.randrange(W), p.r.randrange(H); p.dot(x, y, "#ffffff")
    return p


def beetlejuice():
    p = Poster(127)
    p.sky(["#2a0a4a", "#5a1a7a", "#a83a8a", "#e8705a"], 0, 96); p.stars(30, 50); ball(p, 16, 20, 9, 9, ["#d8ffb0", "#7ac85a", "#2a6a4a"]); p.oval(16, 21, 16, 3, None, "#e8d86a"); p.rect(9, 17, 15, 3, "#8ad86a")
    # crooked house on the hill
    p.poly([(56, 96), (66, 66), (80, 58), (100, 60), (100, 96)], "#2a5a3a"); p.shade([(80, 58), (100, 60), (100, 96), (84, 96)], "#14342a", 8)
    p.poly([(69, 34), (92, 36), (94, 62), (71, 62)], "#f0e8f4"); p.poly([(84, 35), (92, 36), (94, 62), (86, 62)], "#a898c0"); p.poly([(66, 35), (78, 18), (97, 37)], "#4a3a6a"); p.poly([(74, 24), (76, 12), (84, 12), (86, 26)], "#f0e8f4"); p.poly([(72, 13), (79, 2), (88, 13)], "#6a4a8a")
    for x, y in ((73, 40), (81, 40), (88, 41), (78, 16), (89, 51)):
        p.rect(x, y, 4, 6, "#3a2a5a"); p.rect(x + 1, y + 1, 2, 4, "#b8f06a")
    p.rect(77, 51, 6, 11, "#a82a4a"); p.line([(70, 49), (93, 50)], "#4a3a6a", 2); p.line([(78, 62), (72, 78), (84, 96)], "#e8d8a0", 2)
    # striped worm loops out of the sand
    p.sky(["#ffd23f", "#e8a82e", "#a8641e"], 90, H); p.poly([(0, 96), (20, 86), (44, 95), (70, 88), (100, 97), (100, 106), (0, 106)], "#ffd23f")
    pts = []
    for i in range(61):
        t = i / 60; a = pi + t * pi * 1.12; pts.append((34 + 24 * cos(a), 86 + 52 * sin(a) + (t > .9) * 0))
    for i, (x, y) in enumerate(pts):
        r = 9 - 2 * (i / 60)
        p.oval(x, y, r, r, "#14101e" if i // 5 % 2 else "#f4f0e0")
    for i, (x, y) in enumerate(pts):
        a = pi + i / 60 * pi * 1.12
        for q in range(3, 8):
            if i // 5 % 2 == 0 and (i + q) % 2: p.dot(round(x - q * cos(a)), round(y - q * sin(a)), "#b0a8c0")
    p.oval(10, 94, 14, 5, "#ffe98a"); p.oval(10, 95, 12, 3, "#c8862e")
    hx, hy = 55, 92
    p.oval(hx, hy - 4, 13, 14, "#14101e"); p.oval(hx, hy - 4, 11, 12, "#7ad06a"); p.poly([(hx - 10, hy - 3), (hx + 10, hy - 3), (hx + 8, hy + 7), (hx - 8, hy + 7)], "#5a1030")
    for s in (-1, 1):
        p.oval(hx + s * 5, hy - 10, 3, 3, "#ffffff"); p.oval(hx + s * 4, hy - 10, 1, 1, "#d8202e"); p.line([(hx + s * 2, hy - 13), (hx + s * 9, hy - 15)], "#14101e", 2)
    for x in range(-9, 10, 4):
        p.poly([(hx + x - 1, hy - 3), (hx + x + 2, hy - 3), (hx + x, hy + 1)], "#ffffff"); p.poly([(hx + x - 1, hy + 7), (hx + x + 2, hy + 7), (hx + x, hy + 3)], "#ffffff")
    p.oval(hx, hy + 2, 3, 2, "#e8507a")
    # showman of the dead in a striped suit
    x = 73
    p.poly([(x - 13, 150), (x - 13, 128), (x - 7, 120), (x + 7, 120), (x + 14, 128), (x + 14, 150)], "#f4f0f4")
    for q in range(-12, 15, 5):
        p.line([(x + q, 150), (x + q, 124 + abs(q) // 3)], "#14101e", 2)
    p.poly([(x - 5, 120), (x + 5, 120), (x, 133)], "#c8c4d8"); p.line([(x, 122), (x, 133)], "#14101e", 2)
    for pts2 in ([(x - 11, 127), (x - 21, 135), (x - 20, 122)], [(x + 12, 127), (x + 21, 134), (x + 21, 118)]):
        p.line(pts2, "#f4f0f4", 6)
        for (a, b), (c, d) in zip(pts2, pts2[1:]):
            for q in (.25, .65):
                p.line([(a + (c - a) * q - 2, b + (d - b) * q - 1), (a + (c - a) * q + 2, b + (d - b) * q + 1)], "#14101e", 2)
        hxx, hyy = pts2[-1]; p.oval(hxx, hyy - 2, 3, 3, "#dcd4d0")
        for q in (-2, 0, 2):
            p.line([(hxx + q, hyy - 4), (hxx + q * 1.7, hyy - 8)], "#dcd4d0")
    for i in range(15):
        a = (165 + i * 15) * pi / 180; r = 13 + (i * 5) % 5; p.poly([(x + 7 * cos(a + .3), 110 + 7 * sin(a + .3)), (x + r * cos(a), 109 + r * sin(a)), (x + 7 * cos(a - .3), 110 + 7 * sin(a - .3))], "#b8c86a" if i % 2 else "#8aa04a")
    p.oval(x, 111, 8, 9, "#f0ecea"); p.poly([(x - 8, 106), (x - 4, 101), (x + 4, 101), (x + 8, 106), (x + 3, 104), (x - 3, 104)], "#8aa04a")
    for s in (-1, 1):
        p.oval(x + s * 3.5, 110, 2.6, 2.4, "#5a3a6a"); p.dot(round(x + s * 3.5), 110, "#ffffff")
    p.oval(x, 113, 1, 1, "#c8b8c0"); p.line([(x - 5, 115), (x - 2, 117), (x + 3, 117), (x + 6, 114)], "#5a1030"); p.line([(x - 2, 116), (x + 3, 116)], "#d8d05a"); p.oval(x - 7, 116, 1.6, 1.4, "#5a8a3a"); p.dot(x + 6, 118, "#5a8a3a")
    # tombstone, a beetle and a glass of juice
    p.poly([(4, 150), (4, 122), (8, 115), (16, 112), (24, 115), (28, 122), (28, 150)], "#6a6a8a"); p.poly([(22, 114), (28, 122), (28, 150), (24, 150)], "#3c3a5a"); p.line([(6, 122), (10, 116), (16, 114)], "#b0b0cc")
    p.line([(10, 119), (14, 125), (12, 131)], "#3c3a5a")
    for q in (127, 132, 137):
        p.line([(8, q + 2), (4, q)], INK); p.line([(17, q + 2), (22, q)], INK)
    p.oval(13, 133, 6, 8, "#1a3a2a"); p.oval(12, 132, 4, 6, "#3a9a5a"); p.line([(13, 126), (13, 141)], "#0c1a14"); p.oval(13, 124, 4, 3, "#14101e"); p.line([(11, 122), (8, 118)], INK); p.line([(15, 122), (18, 118)], INK); p.dot(10, 129, "#d8ffb0"); p.dot(10, 130, "#d8ffb0")
    p.line([(42, 131), (48, 114)], "#ff5a8a", 2); p.poly([(33, 122), (51, 122), (48, 148), (36, 148)], "#c8e8f4"); p.poly([(34, 127), (50, 127), (47, 146), (37, 146)], "#ff9a1e"); p.poly([(35, 127), (39, 127), (40, 146), (37, 146)], "#ffd05a"); p.oval(42, 127, 8, 2, "#ffc84a"); p.oval(51, 121, 5, 5, "#ff9a1e"); p.oval(51, 121, 3, 3, "#ffe08a")
    return p


def galaxy_quest():
    p = Poster(128)
    # hall of a convention with curtains and spotlights
    p.sky(["#3a0c2a", "#6a1a3a", "#8a2a4a"], 0, 112)
    for x in range(0, 100, 7):
        p.rect(x, 0, 2, 112, "#4a1230"); p.rect(x + 3, 0, 1, 112, "#a83a58")
    p.shade([(4, 0), (10, 0), (48, 92), (14, 92)], "#ffe8b0", 4); p.shade([(90, 0), (96, 0), (86, 92), (52, 92)], "#ffe8b0", 4)
    # giant television set, planet inside
    p.line([(48, 20), (30, 3)], "#c4ccd8", 2); p.line([(52, 20), (72, 2)], "#c4ccd8", 2); p.oval(30, 3, 2, 2, "#ffffff"); p.oval(72, 2, 2, 2, "#ffffff")
    p.d.rounded_rectangle((6, 18, 93, 100), 6, fill="#5a3222"); p.d.rounded_rectangle((8, 20, 91, 98), 5, fill="#a8643a"); p.line([(12, 21), (87, 21)], "#e0a06a"); p.d.rounded_rectangle((11, 24, 78, 95), 9, fill="#1a1420"); 
    for y in range(26, 94):
        for x in range(13, 77):
            if min(x - 13, 76 - x) + min(y - 26, 93 - y) > 5:
                t = (y - 26) / 45 * 3; i = min(2, int(t)); p.dot(x, y, ["#141a4a", "#4a3a8a", "#c86a8a", "#ffb87a"][i + (t - i > (BAYER[y % 4][x % 4] + .5) / 16)] if y < 72 else ["#d8925a", "#a8603e"][(y - 72) / 22 > BAYER[y % 4][x % 4] / 16])
    for _ in range(26):
        p.dot(16 + p.r.randrange(56), 28 + p.r.randrange(24), "#ffffff")
    ball(p, 24, 40, 6, 6, ["#c8fff0", "#4ac8b0", "#1a5a7a"])
    # monster of boulders
    for x, y, a, b in ((38, 80, 5, 6), (52, 80, 5, 6), (45, 66, 12, 11), (32, 60, 6, 6), (59, 60, 6, 6), (27, 69, 5, 6), (64, 50, 5, 6), (65, 41, 6, 5), (26, 77, 5, 4), (45, 50, 8, 7)):
        p.oval(x, y, a + 1, b + 1, "#4a2a24"); ball(p, x, y, a, b, ["#f0b880", "#b87848", "#6a3c2c"])
    p.rect(40, 49, 4, 2, "#1a1014"); p.rect(47, 49, 4, 2, "#1a1014"); p.dot(42, 49, "#ffe14a"); p.dot(48, 49, "#ffe14a"); p.oval(45, 54, 3, 1, "#1a1014")
    # the crew of the series
    for x, h, s, b in ((19, 20, "#f0c09a", "#5a3420"), (30, 19, "#f4d0b0", "#ffe08a"), (62, 19, "#8a5436", "#1a1420"), (71, 20, "#e8c8a8", "#c8a07a")):
        person(p, x, 93, h, "#b0b4c8", la=(-.16, -.45), ra=(.16, -.45), w=3); p.rect(x - 2, 77 if h > 19 else 78, 5, 3, "#a82a3a"); p.rect(x - 2, 83, 5, 1, INK); p.oval(x, 93 - h * .9, 2, 2.5, s); p.rect(x - 2, round(93 - h * .9) - 3, 5, 2, b)
    p.poly([(68, 74), (71, 69), (74, 74)], "#c8a07a"); p.line([(29, 74), (28, 78)], "#ffe08a", 2)
    for y in range(27, 94, 3):
        for x in range(13 + y % 2, 77, 2):
            if min(x - 13, 76 - x) + min(y - 26, 93 - y) > 5 and p.r.random() < .12: p.dot(x, y, "#ffffff")
    for y in (32, 46):
        p.oval(85, y, 4, 4, "#2a1a1a"); p.oval(85, y, 3, 3, "#c4ccd8"); p.line([(85, y), (87, y - 2)], INK)
    for y in range(58, 90, 3):
        p.rect(81, y, 9, 1, "#5a3222")
    # the ship flies right out of the screen
    l, m, d = "#f4f6ff", "#b0b8d0", "#666e90"
    p.glow(62, 34, 20, "#5ad8ff", .5)
    p.poly([(46, 38), (76, 22), (99, 15), (98, 22), (80, 34), (56, 42)], m); p.poly([(46, 38), (76, 22), (99, 15), (78, 28)], l); p.poly([(56, 42), (80, 34), (98, 22), (84, 38), (60, 45)], d); p.poly([(56, 34), (50, 22), (57, 21), (70, 28)], m); p.poly([(50, 22), (57, 21), (60, 25), (53, 27)], "#d8402e"); p.poly([(64, 42), (70, 51), (77, 48), (78, 37)], d); p.poly([(68, 48), (75, 45), (77, 48), (70, 51)], "#d8402e"); p.oval(47, 40, 3, 4, "#5ad8ff"); p.oval(47, 40, 1, 2, "#ffffff"); p.oval(78, 26, 5, 3, "#4a7ac8"); p.line([(75, 25), (80, 24)], "#d8f4ff")
    for i in range(6):
        p.dot(60 + i * 5, 39 - i * 2, "#ffe98a")
    # fans in home-made costumes, arms up, one holds a glowing communicator
    p.rect(0, 104, W, 46, "#1c1230"); p.shade([(0, 104), (100, 104), (100, 118), (0, 118)], "#4a2a5a", 7)
    for x, y, c, h, n in ((10, 124, "#3a8a9a", "#5a3420", 0), (32, 120, "#8a4ab0", "#4ac8a0", 1), (54, 124, "#c84a4a", "#e8b84a", 2), (77, 120, "#3a6ac8", "#2a1a1a", 3), (95, 125, "#8a9a3a", "#c8603a", 4), (20, 138, "#c87a2e", "#1a1420", 5), (44, 138, "#4a9a5a", "#8a5030", 6), (68, 139, "#7a5ac8", "#e8e0f0", 7), (90, 140, "#a83a6a", "#5a3020", 8)):
        p.poly([(x - 10, 150), (x - 8, y + 9), (x, y + 6), (x + 8, y + 9), (x + 10, 150)], c); p.line([(x - 8, y + 11), (x - 11, y), (x - 10, y - 8)], c, 4); p.oval(x - 10, y - 10, 2, 2, "#f0c09a"); p.oval(x, y, 5, 6, h); p.line([(x - 7, y + 9), (x + 7, y + 9)], "#ffe8a0")
        if n % 3 == 1: p.poly([(x - 2, y - 4), (x, y - 13), (x + 3, y - 4)], "#ff8a5a"); p.poly([(x - 5, y - 1), (x - 9, y - 4), (x - 4, y + 3)], h); p.poly([(x + 5, y - 1), (x + 9, y - 4), (x + 4, y + 3)], h)
        if n % 3 == 0: p.line([(x - 2, y - 5), (x - 4, y - 11)], "#ffe14a"); p.line([(x + 2, y - 5), (x + 4, y - 11)], "#ffe14a"); p.oval(x - 4, y - 11, 1, 1, "#5cf07a"); p.oval(x + 4, y - 11, 1, 1, "#5cf07a")
        if n % 3 == 2: p.line([(x + 8, y + 11), (x + 10, y - 2)], c, 3); p.oval(x + 10, y - 4, 2, 2, "#f0c09a")
    p.glow(55, 124, 12, "#5cf07a", .7); p.oval(55, 124, 5, 6, "#3a3a4e"); p.oval(55, 123, 3, 3, "#8affa0"); p.dot(55, 123, "#ffffff"); p.line([(53, 128), (57, 128)], "#ffcf4a"); p.poly([(50, 129), (59, 129), (58, 134), (51, 134)], "#f0c09a")
    return p


def baymax():
    p = Poster(129)
    p.sky(["#4a2a8a", "#b84a9a", "#ff8a7a", "#ffd890"], 0, 96); p.oval(50, 50, 30, 30, "#fff0c0")
    cloud(p, 12, 34, 12, "#ffb8b0", "#d87a9a"); cloud(p, 90, 60, 12, "#ffd0b0", "#e8908a")
    # flying wind turbines shaped like fish
    for x, y, c, s in ((16, 14, "#ff5a3e", 1), (84, 20, "#ffffff", -1), (38, 8, "#ffcf4a", 1)):
        p.line([(x, y), (x + 3 * s, 60)], "#8a4a7a"); p.oval(x, y, 9, 4, c); p.poly([(x - 8 * s, y), (x - 14 * s, y - 5), (x - 12 * s, y), (x - 14 * s, y + 5)], c); p.oval(x + 5 * s, y - 1, 1, 1, INK); p.line([(x - 2, y - 3), (x - 2, y + 3)], "#a8304a"); p.line([(x - 5 * s, y - 2), (x - 5 * s, y + 2)], "#a8304a"); p.poly([(x - 2, y - 4), (x + 3, y - 8), (x + 4, y - 4)], c)
    # city between San Francisco and Tokyo, bridge with curved roofs
    p.r.seed(8); skyline(p, 96, "#8a4a8a", "#ffd890", 14, 34, 9)
    for x, h, w in ((8, 40, 13), (82, 46, 14)):
        for k in range(4):
            y, q = 96 - h + k * 11, w * (.55 + k * .15); p.rect(round(x + 4 - q * .7), y, round(q * 1.4), 11, "#5a2a6a"); p.poly([(x + 4 - q - 3, y - 2), (x + 4 - q, y + 1), (x + 4 + q, y + 1), (x + 4 + q + 3, y - 2), (x + 4 + q * .5, y - 4), (x + 4 - q * .5, y - 4)], "#e8503e")
            for i in range(-1, 2):
                p.rect(round(x + 3 + i * 4), y + 4, 2, 3, "#ffe08a")
        p.line([(x + 4, 96 - h - 4), (x + 4, 96 - h - 11)], "#e8503e")
    p.sky(["#c85a9a", "#5a4aa8", "#2a2a6a"], 92, H); ripples(p, 94, 112, "#ffc8a0", 24)
    p.rect(0, 88, W, 3, "#d8402e")
    for x in (26, 74):
        p.rect(x - 5, 58, 2, 40, "#d8402e"); p.rect(x + 4, 58, 2, 40, "#d8402e"); p.rect(x - 5, 72, 10, 2, "#d8402e"); p.poly([(x - 11, 54), (x - 7, 58), (x + 7, 58), (x + 11, 54), (x + 5, 55), (x - 5, 55)], "#ff6a4a")
    p.line([(0, 72), (10, 80), (26, 57), (40, 78), (50, 83), (60, 78), (74, 57), (90, 80), (100, 72)], "#ff8a6a")
    for x in range(4, 100, 6):
        p.line([(x, 80), (x, 88)], "#e86a52")
    # roof edge
    p.poly([(0, 150), (0, 134), (50, 128), (100, 134), (100, 150)], "#3a2a5a"); p.line([(0, 134), (50, 128), (100, 134)], "#8a6ab8", 2)
    for x in range(4, 100, 9):
        p.line([(x, 136), (50 + (x - 50) * 1.4, 150)], "#241a40")
    # soft white robot, slightly dented vinyl
    t = ["#ffffff", "#f4f4fc", "#c8cce8", "#8a90c0"]
    p.oval(52, 145, 34, 4, "#1c1434")
    ball(p, 40, 134, 11, 13, t); ball(p, 64, 134, 11, 13, t); p.line([(52, 126), (52, 143)], "#8a90c0")
    ball(p, 27, 96, 10, 22, t, -.4, -.5); ball(p, 23, 114, 8, 12, t)
    ball(p, 52, 106, 27, 32, t, -.35, -.45); p.oval(52, 72, 13, 6, "#d0d4ec"); ball(p, 52, 64, 15, 11, t)
    p.oval(45, 64, 2, 2.4, INK); p.oval(60, 64, 2, 2.4, INK); p.line([(45, 64), (60, 64)], INK); p.dot(44, 63, "#ffffff"); p.dot(59, 63, "#ffffff")
    p.oval(63, 92, 4, 4, "#d0d4ec"); p.oval(63, 92, 3, 3, "#ffffff"); p.line([(63, 90), (63, 94)], "#9aa0c8"); p.line([(38, 130), (46, 134), (58, 134), (66, 130)], "#b0b6da")
    for i in range(24):  # raised arm
        q = i / 23; ball(p, 78 + 7.5 * sin(q * 1.6), 100 - q * 26, 8 - q * 1.5, 7, ["#ffffff", "#ffffff", "#f4f4fc", "#c8cce8"], -.5, -.1)
    for x, y in ((79, 62), (83, 59), (88, 60)):
        p.line([(85, 68), (x, y)], "#f4f4fc", 4)
    # lollipop for good patients
    p.line([(91, 68), (91, 54)], "#ffffff"); p.oval(91, 50, 5, 5, "#ff3b4f"); p.oval(90, 49, 3, 3, None, "#ffd0d8"); p.dot(89, 47, "#ffffff")
    # boy with a mop of black hair, tiny magnetic robots
    s = "#f0c49a"
    p.poly([(4, 148), (5, 122), (20, 122), (22, 148)], "#2a3a6a"); p.poly([(9, 122), (16, 122), (15, 140), (10, 140)], "#d8303e"); p.line([(6, 124), (2, 138)], "#2a3a6a", 4); p.line([(20, 124), (28, 130), (35, 124)], "#2a3a6a", 4); p.oval(36, 122, 2, 2, s); p.oval(12, 114, 6, 7, s)
    p.poly([(4, 114), (3, 107), (0, 104), (6, 104), (6, 100), (11, 103), (15, 99), (17, 103), (22, 103), (19, 108), (20, 112), (15, 109), (10, 110), (6, 109), (6, 116)], "#1c1620"); p.dot(13, 114, INK); p.dot(17, 114, INK); p.line([(13, 118), (16, 118)], "#a84a3a")
    for i in range(40):
        x, y = 74 + i % 14 * 2, 147 - i // 14 * 2 - round(3 * sin(i % 14 * .35)); p.dot(x, y, "#0c0816"); p.dot(x + 1, y - 1, "#a8a0d8")
    return p


def iron_giant():
    p = Poster(130)
    p.sky(["#0a1230", "#1a3058", "#3a6a80", "#a8b890", "#ffc87a"], 0, 112); p.stars(70, 70); p.line([(4, 22), (20, 10)], "#8ac8e8"); p.oval(21, 9, 2, 2, "#ffffff"); sparkle(p, 21, 9, 4)
    # harbour town and lighthouse
    p.rect(0, 104, W, 8, "#3a5a70"); p.rect(86, 86, 6, 20, "#f0ece0"); p.rect(86, 92, 6, 3, "#c8403a"); p.rect(86, 99, 6, 3, "#c8403a"); p.rect(85, 82, 8, 4, "#2a2a3a"); p.rect(87, 82, 4, 3, "#ffe98a"); p.poly([(85, 82), (89, 78), (93, 82)], "#c8403a"); p.shade([(86, 83), (60, 74), (60, 90)], "#ffe98a", 5)
    for x, y, h in ((6, 112, 46), (16, 114, 36), (94, 116, 34), (84, 116, 24), (0, 116, 30)):
        pine(p, x, y, h, "#14343c")
    # giant of steel, head and shoulders above the trees
    t = ["#e8f0f0", "#a8b8bc", "#6a7c86", "#36444e"]; k = "#1c2630"
    p.glow(50, 44, 42, "#ffe8b0", .35)
    p.poly([(26, 74), (74, 74), (82, 90), (78, 128), (22, 128), (18, 90)], k); p.poly([(28, 76), (72, 76), (79, 90), (75, 126), (25, 126), (21, 90)], "#7a8c96"); p.shade([(54, 76), (72, 76), (79, 90), (75, 126), (58, 126)], "#46545e", 9); p.line([(29, 77), (70, 77)], "#d0dcdc"); p.rect(0, 112, W, 38, "#1c3a40"); p.poly([(28, 76), (72, 76), (79, 90), (75, 134), (25, 134), (21, 90)], "#7a8c96"); p.shade([(54, 76), (72, 76), (79, 90), (75, 134), (58, 134)], "#46545e", 9); p.line([(29, 77), (70, 77)], "#d0dcdc"); p.line([(22, 118), (78, 118)], k); p.oval(50, 100, 14, 14, k); ball(p, 50, 100, 12, 12, t)
    for a in range(0, 360, 45):
        p.dot(round(50 + 10 * cos(a * pi / 180)), round(100 + 10 * sin(a * pi / 180)), k)
    for s in (-1, 1):
        p.oval(50 + s * 32, 84, 14, 14, k); ball(p, 50 + s * 32, 84, 12, 12, t)
        for a in (30, 90, 150, 210, 330):
            p.dot(round(50 + s * 32 + 9 * cos(a * pi / 180)), round(84 + 9 * sin(a * pi / 180)), k)
    p.rect(43, 64, 14, 12, k)
    for y in range(65, 76, 3):
        p.rect(44, y, 12, 1, "#a8b8bc")
    p.d.rounded_rectangle((32, 20, 67, 58), 12, fill=k); 
    for y in range(22, 57):
        for x in range(34, 66):
            q = min(x - 34, 65 - x) + min(y - 22, 56 - y)
            if q > 8 or (min(x - 34, 65 - x) > 2 and min(y - 22, 56 - y) > 2):
                v = min(2.99, max(0, (x - 38) / 26 * 1.9 + (y - 22) / 34 * .9)); i = int(v); p.dot(x, y, t[i + (v - i > (BAYER[y % 4][x % 4] + .5) / 16)])
    p.rect(48, 13, 4, 14, k); p.rect(49, 13, 2, 14, "#c8d4d4"); p.rect(36, 33, 28, 2, k)
    for s in (-1, 1):
        p.oval(50 + s * 8, 40, 6, 6, k); p.glow(50 + s * 8, 40, 9, "#fff6c0", .5); p.oval(50 + s * 8, 40, 4, 4, "#fffbe0"); p.oval(50 + s * 8, 40, 2, 2, "#ffffff"); p.rect(50 + s * 18 - 2, 36, 4, 9, k); p.rect(50 + s * 18 - 1, 37, 2, 7, "#8a9ca4")
    # wide jaw hanging on hinges
    p.poly([(30, 49), (70, 49), (67, 64), (59, 69), (41, 69), (33, 64)], k); p.poly([(32, 51), (68, 51), (65, 63), (58, 67), (42, 67), (35, 63)], "#8a9ca6"); p.shade([(54, 51), (68, 51), (65, 63), (58, 67), (54, 67)], "#4a5a66", 9); p.line([(33, 52), (66, 52)], "#e0e8e8"); p.line([(39, 57), (45, 60), (55, 60), (61, 57)], k); p.dot(35, 55, k); p.dot(65, 55, k)
    # hill and trees in front, hand of the giant with the boy on it
    for x, y, h in ((5, 134, 34), (18, 136, 26), (95, 134, 38), (84, 138, 26)):
        pine(p, x, y, h, "#0e2a2e")
    p.poly([(0, 150), (0, 130), (20, 126), (50, 134), (80, 128), (100, 130), (100, 150)], "#16302a")
    for x in range(0, 100, 3):
        p.line([(x, 135 + x % 5), (x + 1, 131 + x % 5)], "#2f5a3a")
    def finger(pts, w):
        p.line(pts, k, w + 2); p.line(pts, "#8a9ca6", w); p.line([(x - 1, y - w / 2 + 1) for x, y in pts], "#d0dcdc")
        for x, y in pts[1:-1]:
            p.oval(x, y, w / 2, w / 2, k); p.oval(x, y, w / 2 - 1, w / 2 - 1, "#a8b8bc")
    p.line([(94, 100), (88, 126), (74, 139)], k, 13); p.line([(94, 100), (88, 126), (74, 139)], "#6a7c86", 11); p.oval(88, 126, 6, 6, k); ball(p, 88, 126, 5, 5, t)
    p.poly([(38, 134), (72, 132), (78, 140), (70, 148), (40, 146)], k); p.poly([(40, 136), (71, 134), (76, 140), (69, 146), (41, 144)], "#8a9ca6"); p.line([(41, 136), (70, 134)], "#e0e8e8", 2)
    for x, y in ((25, 127), (32, 124), (39, 126)):
        p.line([(43, 141), (x + 1, 141), (x, y + 6)], k, 8); p.line([(43, 141), (x + 1, 141), (x, y + 6)], "#7a8c96", 6)
        p.rect(x - 3, y, 7, 9, k); p.rect(x - 2, y + 1, 5, 7, "#a8b8bc"); p.rect(x - 2, y + 1, 2, 7, "#e0e8e8"); p.oval(x + 1, 140, 3, 3, k); p.oval(x + 1, 140, 2, 2, "#d0dcdc")
    p.line([(72, 136), (69, 128), (64, 124)], k, 8); p.line([(72, 136), (69, 128), (64, 124)], "#8a9ca6", 6); p.oval(69, 128, 2, 2, "#d0dcdc")
    p.shade([(51, 117), (30, 98), (16, 112)], "#fff2a8", 6)
    person(p, 52, 134, 24, "#c8403a", la=(-.2, -.6), ra=(.17, -.45), w=3); p.rect(49, 123, 3, 11, "#3a4a7a"); p.rect(53, 123, 3, 11, "#3a4a7a"); p.oval(52, 112, 3.5, 4, "#f4c8a0"); p.poly([(48, 112), (48, 108), (53, 106), (57, 109), (56, 111), (51, 110)], "#6a3a1e"); p.dot(50, 112, INK); p.rect(45, 118, 5, 3, "#ffe14a"); p.oval(45, 119, 1, 2, "#ffffff")
    return p


def short_circuit():
    p = Poster(131)
    p.sky(["#2a2050", "#6a3a78", "#d8706a", "#ffc88a"], 0, 90)
    # storm over the coast, the lightning that wakes him
    for x, y, r in ((12, 12, 20), (38, 6, 20), (66, 10, 22), (92, 8, 18)):
        cloud(p, x, y + 3, r, "#241c48")
    for x, y, r in ((12, 12, 20), (38, 6, 20), (66, 10, 22), (92, 8, 18)):
        cloud(p, x, y, r, "#4a4078"); p.shade([(x - r, y - 12), (x + r, y - 12), (x + r * .4, y), (x - r * .8, y)], "#6a5a98", 6)
    p.glow(76, 40, 28, "#d8d0ff", .6)
    for pts in ([(70, 12), (78, 26), (70, 32), (82, 48), (74, 53), (80, 68)], [(82, 48), (90, 56), (87, 63)]):
        p.line(pts, "#b0a0ff", 4); p.line(pts, "#ffffff", 2)
    # long steel bridge
    p.sky(["#c8788a", "#6a5a8a"], 78, 96); ripples(p, 80, 92, "#ffd8b0", 18); p.rect(0, 74, W, 2, "#3a2a50")
    for x in (4, 28, 88):
        p.line([(x, 74), (x + 9, 62), (x + 18, 74)], "#3a2a50"); p.line([(x + 9, 62), (x + 9, 90)], "#3a2a50", 2)
        for q in (4, 13):
            p.line([(x + q, 74), (x + 9, 62)], "#3a2a50"); p.line([(x + q, 68), (x + q, 74)], "#3a2a50")
    # snack van of his friend
    p.poly([(66, 72), (98, 72), (100, 76), (100, 108), (62, 108), (62, 82)], "#fff0d8"); p.rect(62, 98, 38, 5, "#ff7a5a"); p.rect(72, 80, 24, 13, "#5a3a4a"); p.rect(74, 82, 20, 9, "#ffe08a"); p.rect(70, 92, 28, 2, "#c8a888")
    for i in range(7):
        p.poly([(68 + i * 5, 74), (73 + i * 5, 74), (72 + i * 5, 81), (67 + i * 5, 81)], "#ff5a5a" if i % 2 else "#ffffff")
    p.poly([(80, 71), (86, 71), (83, 60)], "#e0a05a"); p.oval(83, 58, 5, 4, "#ffb0c8"); p.oval(82, 54, 3, 3, "#fff0d8"); p.dot(83, 50, "#ff3b4f"); p.oval(70, 109, 5, 5, INK); p.oval(94, 109, 5, 5, INK); p.oval(70, 109, 2, 2, "#c4ccd8"); p.oval(94, 109, 2, 2, "#c4ccd8")
    p.oval(84, 87, 3, 4, "#f0c09a"); p.oval(84, 84, 4, 2, "#8a4a24"); p.rect(80, 85, 2, 6, "#8a4a24"); p.rect(86, 85, 2, 6, "#8a4a24")
    p.sky(["#8ac85a", "#4a9a4a", "#1f5a3a"], 94, H) if False else p.shade([(0, 94), (100, 94), (100, 96), (0, 96)], "#4a9a4a", 16)
    for y in range(96, H):
        for x in range(W):
            if p.im.getpixel((x, y)) in ((106, 90, 138), (200, 120, 138), (255, 200, 138), (0, 0, 0)):
                p.dot(x, y, ["#6ab85a", "#3a8a4a", "#1f5a3a"][min(2, int((y - 96) / 22 + BAYER[y % 4][x % 4] / 20))])
    p.rect(62, 113, 38, 2, "#1f5a3a")
    # robot: tracks, thin body, long neck, eyes with shutters
    k, l, m, d = "#1c1a2a", "#f0f4fc", "#a8b4c8", "#5e6880"
    for s in (0, 1):
        x = 12 + s * 28
        p.poly([(x - 1, 143), (x + 4, 122), (x + 12, 122), (x + 19, 143), (x + 14, 148), (x + 3, 148)], k); p.poly([(x + 4, 141), (x + 7, 127), (x + 10, 127), (x + 14, 141)], d)
        for q in range(5):
            p.line([(x - 1 + q, 142 - q * 4.6), (x + 1 + q, 142 - q * 4.6)], m); p.line([(x + 18 - q * 1.4, 142 - q * 4.6), (x + 16 - q * 1.4, 142 - q * 4.6)], m)
        for u, v in ((3, 143), (9, 143), (15, 143), (8, 126)):
            p.oval(x + u, v, 3, 3, m); p.oval(x + u, v, 1, 1, k)
    p.rect(26, 126, 20, 6, d); p.rect(26, 126, 20, 2, l)
    p.line([(36, 126), (36, 112)], d, 6); p.line([(35, 126), (35, 112)], l, 2)
    p.poly([(20, 92), (52, 92), (48, 113), (24, 113)], k); p.poly([(22, 94), (50, 94), (46, 111), (26, 111)], m); p.poly([(38, 94), (50, 94), (46, 111), (40, 111)], d); p.line([(22, 94), (50, 94)], l, 2); p.rect(28, 99, 16, 8, k)
    for i, c in enumerate(["#ff3b4f", "#ffe14a", "#3fdc7a", "#3fe0e8"]):
        p.rect(30 + i * 3, 101, 2, 2, c); p.rect(30 + i * 3, 104, 2, 1, "#ffffff")
    p.line([(36, 92), (36, 76)], k, 6); p.line([(36, 92), (36, 76)], m, 4)
    for y in range(77, 92, 3):
        p.line([(34, y), (38, y)], d)
    p.poly([(26, 78), (46, 78), (43, 83), (29, 83)], k); p.poly([(28, 79), (44, 79), (42, 81), (30, 81)], l)
    for s in (-1, 1):
        x = 36 + s * 10
        p.oval(x, 68, 10, 10, k); ball(p, x, 68, 8.5, 8.5, [l, m, d]); p.oval(x, 68, 6, 6, k); p.oval(x, 68, 5, 5, "#2a5a9a"); p.oval(x, 68, 3, 3, "#8ae8ff"); p.dot(x - 1, 66, "#ffffff"); p.dot(x - 2, 67, "#ffffff")
        p.poly([(x - 9, 60 - s), (x + 9, 60 + s), (x + 8, 54 + s * 3), (x - 8, 54 - s * 3)], k); p.poly([(x - 7, 59 - s), (x + 7, 59 + s), (x + 6, 56 + s * 2), (x - 6, 56 - s * 2)], m)
    p.rect(34, 64, 4, 9, d)
    # arms: one holds an open book, a butterfly sits on the other
    for pts in ([(22, 97), (10, 106), (13, 118)], [(50, 97), (62, 103), (64, 88)]):
        p.line(pts, k, 6); p.line(pts, m, 4); p.oval(*pts[1], 4, 4, k); p.oval(*pts[1], 2.6, 2.6, l)
    p.line([(64, 88), (60, 82)], k, 2); p.line([(64, 88), (64, 80)], k, 2); p.line([(64, 88), (69, 83)], k, 2)
    for s in (-1, 1):
        p.poly([(64, 77), (64 + s * 9, 67), (64 + s * 11, 74), (64 + s * 5, 78)], "#ff8a1e"); p.poly([(64, 78), (64 + s * 8, 79), (64 + s * 6, 85), (64 + s * 2, 82)], "#ffc83a"); p.line([(64, 77), (64 + s * 9, 67), (64 + s * 11, 74), (64 + s * 5, 78)], INK); p.dot(64 + s * 8, 72, "#ffffff"); p.line([(64, 74), (64 + s * 3, 70)], INK)
    p.line([(64, 74), (64, 82)], INK, 2)
    p.poly([(2, 116), (14, 119), (26, 116), (26, 129), (14, 132), (2, 129)], "#a82a3a"); p.poly([(3, 114), (14, 118), (14, 130), (3, 127)], "#fff8e0"); p.poly([(14, 118), (25, 114), (25, 127), (14, 130)], "#e8dcc0")
    for y in (118, 121, 124):
        p.line([(5, y), (12, y + 2)], "#8a8298"); p.line([(16, y + 2), (23, y)], "#8a8298")
    # stack of books he has read, daisies, a grasshopper
    for i, (c, w) in enumerate([("#3a6ac8", 28), ("#e8b83a", 24), ("#c84a5a", 26), ("#4a9a8a", 21)]):
        x, y = 84 - w // 2 + (i % 2) * 2, 143 - i * 6; p.rect(x, y, w, 6, c); p.rect(x + w - 3, y + 1, 3, 4, "#fff8e0"); p.rect(x + 3, y, 2, 6, "#ffffff"); p.line([(x, y + 5), (x + w - 1, y + 5)], INK)
    p.line([(76, 123), (82, 121), (88, 122)], "#8af05a", 3); p.line([(82, 122), (86, 116), (90, 124)], "#4ab83a", 1); p.oval(76, 121, 2, 2, "#8af05a"); p.dot(75, 120, INK); p.line([(75, 119), (71, 115)], "#4ab83a"); p.line([(78, 123), (77, 125)], "#4ab83a")
    for x, y in ((4, 142), (62, 146), (66, 134), (8, 148)):
        for a in range(0, 360, 60):
            p.dot(round(x + 2 * cos(a * pi / 180)), round(y + 2 * sin(a * pi / 180)), "#ffffff")
        p.dot(x, y, "#ffd23f")
    return p


def hitchhiker():
    p = Poster(132)
    p.sky(["#0a0a2a", "#1c1a5a", "#4a2a8a", "#b84a9a"], 0, 120); p.stars(100, 110)
    # earth with a dotted line for the bypass, yellow building fleet
    p.glow(28, 60, 36, "#5ac8ff", .6); ball(p, 28, 60, 25, 25, ["#a8f0ff", "#3a9af0", "#1f5ac8", "#122a6a"])
    for pts in ([(12, 44), (22, 38), (32, 40), (34, 48), (26, 54), (24, 62), (16, 58)], [(28, 66), (38, 64), (44, 70), (38, 80), (32, 82)], [(44, 48), (51, 54), (50, 62), (44, 58)], [(8, 68), (14, 72), (12, 78)]):
        p.poly(pts, "#5cc85a"); p.shade(pts, "#2f8a4a", 5)
    for x, y, r in ((18, 50, 6), (38, 58, 7), (20, 74, 6)):
        p.oval(x, y, r, 1.6, "#ffffff")
    for x, y, w in ((52, 6, 40), (4, 14, 34), (66, 32, 30)):
        h = w * .42
        p.rect(x, y, w, round(h), "#a87a14"); p.rect(x, y, w, round(h * .55), "#ffcf2e"); p.rect(x + round(w * .12), y - 4, round(w * .4), 4, "#e8ac1e"); p.rect(x + round(w * .7), y + round(h), round(w * .2), 4, "#7a5610"); p.rect(x, y, w, 1, "#fff09a")
        for i in range(x + 2, x + w - 3, 4):
            p.rect(i, y + round(h * .3), 2, 2, "#5a3c0c")
        for i in range(x, x + w - 4, 8):
            p.poly([(i, y + round(h) - 1), (i + 4, y + round(h) - 1), (i + 7, y + round(h) - 4), (i + 3, y + round(h) - 4)], "#1c1a2a")
        p.shade([(x + w * .1, y + h), (x + w * .4, y + h), (x + w * .5, y + h + 16), (x, y + h + 16)], "#ffe98a", 3)
    # whale and a pot of petunias on their way down
    p.poly([(58, 74), (64, 64), (76, 60), (88, 63), (94, 72), (92, 82), (82, 87), (68, 85)], "#4a6aa8"); p.poly([(60, 78), (68, 85), (82, 87), (92, 82), (90, 77), (76, 80)], "#d8e8f8"); p.poly([(60, 76), (54, 66), (47, 66), (52, 72), (47, 78), (55, 78)], "#4a6aa8"); p.poly([(76, 80), (72, 92), (82, 84)], "#34508a"); p.oval(86, 73, 2, 2, "#ffffff"); p.dot(87, 73, INK); p.line([(84, 79), (89, 78), (92, 75)], "#1c2a5a"); p.line([(66, 65), (76, 61), (86, 63)], "#8ab0e0")
    for x in range(66, 90, 4):
        p.line([(x, 83), (x + 2, 81)], "#8aa8d0")
    for x, y in ((62, 56), (72, 52), (84, 54), (92, 58), (42, 88), (50, 92)):
        p.line([(x, y), (x, y - 5)], "#d8c8ff")
    p.poly([(38, 98), (48, 98), (46, 107), (40, 107)], "#d8703a"); p.rect(37, 96, 12, 3, "#f0945a")
    for x, y in ((39, 93), (43, 90), (47, 93)):
        p.line([(43, 97), (x, y)], "#3fae54"); p.oval(x, y, 2.4, 2.2, "#ff8ad8"); p.dot(x, y, "#ffffff")
    # dolphins say goodbye
    for x, y in ((6, 100), (18, 94)):
        p.poly([(x - 6, y + 6), (x - 4, y), (x + 2, y - 4), (x + 8, y - 3), (x + 12, y - 1), (x + 7, y), (x + 1, y + 2), (x - 3, y + 7)], "#8ab8e0"); p.poly([(x, y - 3), (x - 2, y - 7), (x + 4, y - 4)], "#5a88b8"); p.dot(x + 6, y - 2, INK)
    # ground of an unknown planet
    p.sky(["#f0a05a", "#c8604a", "#7a3048"], 122, H); p.poly([(0, 122), (30, 116), (60, 121), (100, 114), (100, 126), (0, 126)], "#f0a05a")
    # traveller in a dressing gown, thumb up, towel over the shoulder
    s = "#f0c49a"; g, gd = "#7a9a6a", "#4a6a4e"
    p.rect(20, 138, 5, 8, "#a8c8e8"); p.rect(28, 138, 5, 8, "#a8c8e8"); p.oval(21, 147, 5, 2, "#a84a3a"); p.oval(31, 147, 5, 2, "#a84a3a")
    p.poly([(18, 114), (35, 114), (38, 141), (15, 141)], g); p.shade([(28, 114), (35, 114), (38, 141), (28, 141)], gd, 9); p.poly([(23, 114), (30, 114), (27, 126)], "#e8f0ff"); p.line([(23, 114), (27, 126), (27, 141)], gd); p.line([(16, 128), (37, 128)], "#c8483a", 2); p.line([(29, 129), (31, 136)], "#c8483a", 2)
    p.line([(33, 117), (44, 122), (50, 113)], g, 5); p.rect(48, 107, 6, 6, s); p.line([(50, 107), (50, 102)], s, 2); p.line([(51, 109), (54, 109)], "#b8885e"); p.line([(51, 111), (54, 111)], "#b8885e")
    p.oval(26, 107, 6, 7, s); p.poly([(19, 107), (19, 101), (24, 97), (32, 99), (33, 105), (29, 102), (23, 103), (21, 109)], "#6a4428"); p.dot(26, 107, INK); p.dot(30, 107, INK); p.line([(26, 111), (30, 110)], "#8a3a34"); p.line([(25, 105), (27, 104)], "#6a4428")
    p.poly([(13, 113), (22, 112), (23, 137), (11, 137)], "#4ac8e0"); p.line([(12, 118), (22, 118)], "#ffffff", 2); p.line([(12, 124), (22, 124)], "#ff7ab0", 2); p.line([(12, 130), (22, 130)], "#ffffff", 2)
    for x in range(11, 24, 2):
        p.line([(x, 137), (x, 139)], "#ffffff")
    # sad robot with a much too large round head
    t = ["#ffffff", "#e0e4f0", "#a0a8c4", "#6a7090"]
    p.oval(76, 147, 17, 3, "#5a2038"); ball(p, 69, 143, 5, 5, t); ball(p, 83, 143, 5, 5, t); ball(p, 76, 131, 10, 11, t); p.line([(67, 126), (61, 134), (62, 142)], "#a0a8c4", 5); p.line([(85, 126), (91, 134), (90, 142)], "#8088a8", 5); p.oval(62, 143, 3, 3, "#e0e4f0"); p.oval(90, 143, 3, 3, "#a0a8c4"); ball(p, 76, 110, 18, 16, t)
    p.poly([(63, 113), (72, 110), (72, 114), (66, 116)], "#1c2a2a"); p.poly([(89, 113), (80, 110), (80, 114), (86, 116)], "#1c2a2a"); p.poly([(65, 114), (71, 112), (71, 113), (66, 115)], "#5cf07a"); p.poly([(87, 114), (81, 112), (81, 113), (86, 115)], "#5cf07a"); p.line([(72, 121), (76, 119), (80, 121)], "#6a7090"); p.line([(60, 106), (92, 106)], "#b8c0d8"); p.oval(76, 131, 3, 3, "#6a7090"); p.oval(76, 131, 2, 2, "#8ae8ff")
    # electronic travel guide and a small yellow fish
    p.poly([(42, 130), (57, 127), (60, 144), (45, 147)], "#1c2434"); p.poly([(44, 132), (56, 129), (57, 138), (46, 140)], "#5cf0b0"); p.oval(51, 134, 3, 2, None, "#1a6a5a"); p.dot(51, 134, "#1a6a5a"); p.line([(47, 143), (57, 141)], "#ff5a5a"); p.oval(6, 143, 4, 2, "#ffe14a"); p.poly([(3, 143), (0, 140), (0, 146)], "#ffb02e"); p.dot(8, 142, INK)
    return p


def ready_player_one():
    p = Poster(133)
    p.sky(["#08061e", "#1c0f4a", "#4a1a8a", "#c83a9a", "#ff9a6a"], 0, 112); p.stars(60, 60)
    # golden egg in a gate of light
    for r, c in ((40, "#5a3aff"), (30, "#b04aff"), (20, "#ffb03a")):
        p.glow(50, 32, r, c, .6)
    for k in range(2):
        for a in range(0, 360, 30):
            ring(p, 50, 32, 25 + k * 5, 26 + k * 5, a + k * 11, a + k * 11 + 14, ["#5ae8ff", "#ff5ad8", "#8a7aff"][k])
    ball(p, 50, 32, 13, 17, ["#fffbd0", "#ffe04a", "#f0a01e", "#a85a14"]); 
    for y in (26, 38):
        for x in range(40, 61):
            if ((x - 50) / 13) ** 2 + ((y - 32) / 17) ** 2 < .85: p.dot(x, y + (x // 2) % 2 * 2, "#a85a14")
    p.line([(44, 22), (42, 28)], "#ffffff", 2)
    # three keys of copper, jade and crystal
    for x, y, c, l in ((18, 24, "#c8683a", "#ffc09a"), (82, 24, "#2ab87a", "#a8ffd0"), (50, 62, "#7ad8ff", "#ffffff")):
        p.glow(x, y + 4, 12, c, .5); p.oval(x, y - 3, 5, 5, c); p.oval(x, y - 3, 2, 2, "#1c0f4a"); p.rect(x - 1, y + 2, 3, 14, c); p.rect(x + 2, y + 9, 4, 2, c); p.rect(x + 2, y + 13, 5, 2, c); p.line([(x - 1, y + 2), (x - 1, y + 15)], l); p.line([(x - 4, y - 5), (x - 2, y - 7)], l)
    # road of light with a racing car and a motorbike
    # stacks of trailers left and right
    p.poly([(0, 112), (100, 112), (100, 150), (0, 150)], "#241640")
    for x0, w, y0 in ((-6, 32, 44), (72, 34, 52)):
        p.rect(x0 + 3, y0 - 4, 2, 110, "#1a1230"); p.rect(x0 + w - 4, y0 - 4, 2, 110, "#1a1230")
        for i in range(8):
            y = y0 + i * 12; q = (i * 5 + x0) % 5 - 2; c, d = [("#c8b8a8", "#8a7a7a"), ("#6a9ab0", "#4a6a8a"), ("#c87a5a", "#8a4a44"), ("#b0b86a", "#7a7a4a")][(i + (x0 > 0)) % 4]
            p.rect(x0 + q, y, w, 9, c); p.rect(x0 + q, y + 5, w, 4, d); p.line([(x0 + q, y), (x0 + q + w - 1, y)], "#f4e8d8"); p.rect(x0 - 1, y + 9, w + 2, 2, "#3a2a50")
            for u in (6, 13, 23):
                p.rect(x0 + q + u, y + 2, 4, 3, "#ffe08a" if (u + i) % 3 else "#5ae8ff")
            p.rect(x0 + q + 18, y + 2, 3, 7, "#4a2a3a")
        p.line([(x0 + 10, y0), (x0 + 10, y0 - 8)], "#c4ccd8"); p.oval(x0 + 12, y0 - 9, 4, 3, "#c4ccd8"); p.oval(x0 + 13, y0 - 9, 2, 1.5, "#6a7090")
    for i in range(9):  # ladder
        p.line([(26, 60 + i * 6), (30, 60 + i * 6)], "#a89ab8")
    p.line([(26, 56), (26, 112)], "#a89ab8"); p.line([(30, 56), (30, 112)], "#a89ab8")
    # digital grid pulled out of the glasses
    for i in range(-6, 7):
        p.line([(50 + i * 2, 84), (50 + i * 11, 128)], "#5a3aff")
    for y in (86, 89, 93, 99, 107, 117):
        p.line([(28, y), (71, y)], "#5a3aff")
    # player with visor and data gloves
    s, sd = "#e8b890", "#b8805e"; k = "#141226"
    p.poly([(22, 150), (26, 136), (42, 130), (58, 130), (74, 136), (78, 150)], "#2a3a5a"); p.poly([(42, 130), (58, 130), (50, 142)], "#d8485a"); p.line([(38, 131), (44, 150)], "#5a7aa8", 2); p.line([(62, 131), (56, 150)], "#5a7aa8", 2); p.rect(44, 122, 12, 11, sd)
    p.oval(50, 110, 14, 17, s); p.shade([(54, 94), (66, 94), (64, 122), (56, 126)], sd, 7); p.poly([(34, 108), (34, 96), (42, 88), (56, 86), (66, 94), (66, 108), (62, 101), (38, 101)], "#4a2c1c"); p.line([(42, 91), (52, 89)], "#8a5a3a"); p.line([(45, 95), (56, 92)], "#8a5a3a")
    p.d.rounded_rectangle((32, 100, 67, 114), 4, fill=k); p.d.rounded_rectangle((35, 102, 64, 112), 3, fill="#2a2a5a"); p.shade([(36, 103), (63, 103), (63, 111), (36, 111)], "#5ae8ff", 8); p.line([(37, 103), (60, 103)], "#ffffff"); p.oval(50, 107, 2, 3, "#ffd23f"); p.rect(40, 106, 3, 2, "#ff5ad8"); p.rect(57, 106, 3, 2, "#5cf07a"); p.oval(50, 118, 2, 1.4, sd); p.line([(45, 122), (50, 123), (55, 121)], "#8a3a3a")
    for f in (lambda x: x, lambda x: 100 - x):
        p.line([(f(24), 150), (f(18), 136)], "#2a3a5a", 9); p.poly([(f(11), 136), (f(10), 124), (f(25), 124), (f(24), 136)], k); p.rect(min(f(11), f(24)), 133, 14, 2, "#5ae8ff")
        for x, u, v in ((11, 7, 116), (15, 13, 112), (19, 19, 111), (23, 25, 114)):
            p.line([(f(x), 126), (f(u), v)], k, 4); p.oval(f(u), v, 1.6, 1.6, "#5ae8ff"); p.oval(f(x), 126, 1, 1, "#ff5ad8")
        p.line([(f(24), 131), (f(31), 125)], k, 4); p.oval(f(31), 125, 1.6, 1.6, "#5ae8ff")
    return p


def spider_hero():
    p = Poster(134)
    p.sky(["#3a1a5a", "#a83a6a", "#ff8a5a", "#ffd88a"], 0, 110); p.oval(64, 66, 20, 20, "#fff0b8")
    p.r.seed(5); skyline(p, 118, "#b85a7a", None, 24, 52, 9); skyline(p, 126, "#6a3a6a", "#ffc87a", 14, 40, 11)
    # canyon of houses in steep perspective
    p.poly([(0, 0), (16, 14), (22, 150), (0, 150)], "#2a1a40"); p.poly([(16, 14), (24, 22), (28, 150), (22, 150)], "#4a2a5a"); p.poly([(100, 26), (86, 36), (80, 150), (100, 150)], "#241638"); p.poly([(86, 36), (80, 42), (75, 150), (80, 150)], "#4a2a5a")
    for y in range(20, 140, 9):
        for x in (3, 9, 15):
            if p.r.random() < .7: p.rect(x, y + x // 3, 3, 5, "#ffc85a")
        for x in (85, 91, 96):
            if y > 34 and p.r.random() < .7: p.rect(x, y + (96 - x) // 3, 3, 5, "#ffc85a")
    # web across the upper corner
    w = "#f4ecff"; a = [4, 22, 40, 58, 76, 92]
    for q in a:
        p.line([(0, 0), (66 * cos(q * pi / 180), 66 * sin(q * pi / 180))], w)
    for r in (12, 21, 31, 42, 54):
        for q0, q1 in zip(a, a[1:]):
            m = (q0 + q1) / 2; p.line([(r * cos(t * pi / 180), r * sin(t * pi / 180)) if i != 1 else (r * .88 * cos(m * pi / 180), r * .88 * sin(m * pi / 180)) for i, t in enumerate((q0, m, q1))], w)
    # rival in green on a flying wing
    g, gd = "#4ac85a", "#1f7a3e"
    p.poly([(66, 40), (76, 34), (82, 36), (88, 32), (99, 34), (90, 40), (82, 41), (74, 43)], "#5a4a8a"); p.line([(66, 40), (76, 35), (82, 37), (88, 33), (99, 34)], "#b0a0e0"); p.glow(80, 45, 8, "#ffb03a", .7); person(p, 82, 36, 21, g, la=(-.32, -.5), ra=(.3, -.85), ll=(-.17, 0), rl=(.17, 0), w=3); p.oval(82, 17, 3, 3.5, gd); p.poly([(79, 17), (74, 13), (80, 14)], gd); p.poly([(85, 17), (90, 13), (84, 14)], gd); p.dot(81, 17, "#ffe14a"); p.dot(83, 17, "#ffe14a"); p.poly([(80, 14), (84, 14), (87, 8), (81, 11)], "#8a4ac8"); p.oval(89, 17, 2, 2, "#ff8a1e")
    # hero swings on a thread, red and blue
    r, rd, b, bd = "#e0202e", "#8a1024", "#2a5ad0", "#16307a"
    p.line([(70, 0), (58, 47)], "#ffffff"); p.line([(69, 0), (57, 47)], "#d0c8f0")
    p.line([(48, 70), (56, 58), (58, 46)], b, 7); p.line([(56, 58), (58, 46)], r, 6); p.oval(58, 45, 3, 3, r)
    p.line([(40, 92), (26, 98), (34, 114)], b, 9); p.line([(28, 102), (34, 115)], r, 8); p.line([(33, 116), (39, 116)], r, 5)
    p.line([(44, 94), (62, 96), (70, 112)], bd, 9); p.line([(64, 98), (70, 112)], rd, 8); p.line([(70, 113), (76, 110)], rd, 5)
    p.poly([(28, 72), (38, 64), (52, 70), (50, 86), (46, 97), (36, 96), (32, 86)], b); p.poly([(33, 69), (40, 65), (49, 69), (46, 84), (46, 90), (37, 90), (36, 84)], r); p.shade([(43, 66), (52, 70), (50, 86), (46, 97), (42, 97)], bd, 5); p.line([(35, 90), (47, 91)], rd, 2)
    p.line([(31, 72), (18, 78), (12, 70)], b, 7); p.line([(18, 78), (12, 69)], r, 6); p.oval(11, 67, 3, 3, r); p.line([(11, 66), (0, 52)], "#ffffff")
    ball(p, 39, 56, 9, 11, ["#ff5a5a", r, rd]); 
    for q in range(0, 360, 45):
        p.line([(39, 58), (39 + 8 * cos(q * pi / 180), 58 + 10 * sin(q * pi / 180))], "#6a0c1c") if q != 90 else None
    p.oval(39, 58, 5, 5, None, "#6a0c1c")
    for s in (-1, 1):
        p.poly([(39 + s * 1.5, 58), (39 + s * 7, 51), (39 + s * 8, 57), (39 + s * 4, 61)], INK); p.poly([(39 + s * 3, 57), (39 + s * 6.5, 53), (39 + s * 7, 56), (39 + s * 4, 59)], "#ffffff")
    for x, y in ((38, 74), (44, 75), (41, 80), (38, 86), (44, 86)):
        p.dot(x, y, "#6a0c1c"); p.dot(x + 1, y + 1, "#6a0c1c")
    # his other life: camera, glasses, a mask; and the spider that started it
    p.poly([(0, 150), (0, 130), (100, 130), (100, 150)], "#1c1230"); p.rect(0, 129, W, 3, "#8a6a9a"); p.rect(0, 132, W, 1, "#4a3a5e")
    p.d.rounded_rectangle((8, 119, 33, 135), 2, fill="#14121e"); p.rect(8, 121, 26, 4, "#a8b0c4"); p.rect(16, 115, 10, 5, "#a8b0c4"); p.oval(21, 128, 7, 7, "#3a3a4e"); p.oval(21, 128, 5, 5, "#1a2a5a"); p.oval(21, 128, 3, 3, "#5aa8e8"); p.dot(19, 126, "#ffffff"); p.rect(28, 117, 4, 2, "#ff5a4a"); p.line([(8, 122), (2, 132), (6, 144), (20, 146), (34, 141)], "#6a4a3a", 2)
    p.oval(47, 141, 6, 5, None, "#0c0a14", 2); p.oval(62, 141, 6, 5, None, "#0c0a14", 2); p.line([(53, 140), (56, 140)], "#0c0a14", 2); p.shade([(43, 137), (51, 137), (51, 145), (43, 145)], "#c8e8ff", 7); p.shade([(58, 137), (66, 137), (66, 145), (58, 145)], "#c8e8ff", 7)
    p.oval(47, 141, 6, 5, None, "#8a7a9a", 1); p.oval(62, 141, 6, 5, None, "#8a7a9a", 1); p.line([(41, 139), (37, 135)], "#8a7a9a")
    p.glow(84, 136, 15, "#ff4a5a", .6)
    for s in (-1, 1):
        for y0, x1, y1, x2, y2 in ((133, 7, 126, 11, 131), (135, 9, 131, 14, 137), (137, 9, 139, 13, 145), (139, 6, 144, 8, 149)):
            p.line([(84 + s * 2, y0), (84 + s * x1, y1), (84 + s * x2, y2)], "#3a7af0")
    p.oval(84, 141, 4, 5, "#e0202e"); p.oval(84, 134, 3, 3, "#ff5a5a"); p.line([(84, 138), (84, 144)], "#3a7af0"); p.dot(83, 132, "#ffffff"); p.dot(85, 132, "#ffffff")
    return p


def super_flight():  # Superman
    p = Poster(135)
    p.sky(["#1a4ab0", "#3a8ae0", "#8ad0f8", "#ffe8c0"], 0, 112)
    p.oval(20, 26, 17, 17, "#fff2b8"); p.glow(20, 26, 30, "#fff2b8", .6)
    cloud(p, 14, 48, 15, "#ffffff", "#b8dcf4"); cloud(p, 88, 14, 14, "#ffffff", "#b8dcf4")
    p.r.seed(9); skyline(p, 116, "#7aa8d8", None, 20, 44, 8); skyline(p, 118, "#3a5a90", "#ffe8a0", 10, 32, 11)
    # newspaper house with a globe on its roof
    p.rect(50, 80, 22, 38, "#c8a878"); p.rect(64, 80, 8, 38, "#8a6a54"); p.rect(54, 75, 14, 5, "#d8bc8c"); p.oval(61, 67, 9, 9, "#8a5a1e"); ball(p, 61, 67, 8, 8, ["#fff0a0", "#ffc83a", "#a86a1a"]); p.d.arc((56, 59, 66, 75), 0, 360, fill="#8a5a1e"); p.line([(53, 67), (69, 67)], "#8a5a1e"); p.d.arc((49, 64, 73, 71), 0, 180, fill="#ffffff")
    for y in range(84, 116, 6):
        for x in (52, 56, 60, 65, 68):
            p.rect(x, y, 2, 4, "#fff6c8" if (x + y) % 5 else "#4a6a9a")
    # man in the red cape, up and away, seen from below and behind
    r, rl, rd, b, bl, bd, s = "#d8202e", "#ff5a4a", "#8a1024", "#2a5ac8", "#5a8af0", "#16307a", "#f0c09a"
    for i in range(7):
        p.line([(20 + i * 6, 76 - i * 3 + (i % 2) * 8), (8 + i * 6, 90 - i * 3 + (i % 2) * 8)], "#ffffff")
    p.line([(58, 48), (44, 62), (32, 72)], b, 8); p.line([(62, 52), (52, 66), (42, 78)], bd, 8); p.line([(39, 66), (28, 75)], r, 7); p.line([(47, 72), (38, 83)], rd, 7)
    p.poly([(54, 44), (68, 28), (80, 36), (68, 54), (60, 56)], b); p.shade([(74, 32), (80, 36), (68, 54), (60, 56)], bd, 9)
    p.line([(78, 36), (86, 42), (82, 50)], b, 6); p.oval(81, 52, 3, 3, s)
    p.line([(72, 30), (82, 18), (90, 7)], b, 7); p.line([(71, 28), (81, 16), (88, 7)], bl, 2); p.oval(91, 5, 4, 4, s); p.line([(89, 4), (92, 7)], "#b87a58")
    p.poly([(68, 27), (78, 34), (74, 46), (66, 60), (56, 70), (50, 62), (40, 64), (34, 54), (22, 56), (36, 42), (52, 30)], r); p.poly([(68, 27), (52, 30), (36, 42), (22, 56), (34, 50), (50, 40)], rl); p.poly([(78, 34), (74, 46), (66, 60), (56, 70), (64, 52)], rd); p.line([(70, 31), (52, 48), (40, 64)], rd, 2); p.line([(66, 30), (46, 44), (34, 54)], rd)
    p.oval(78, 27, 6, 6, s); p.poly([(71, 28), (71, 21), (76, 18), (83, 20), (84, 25), (79, 23), (77, 29), (73, 31)], "#1a1a30"); p.line([(75, 20), (80, 20)], "#4a6ab0"); p.dot(81, 26, INK); p.line([(80, 30), (82, 29)], "#a84a3a")
    # street
    p.sky(["#5a6488", "#3a3e60"], 118, H); p.poly([(0, 124), (100, 124), (100, 127), (0, 127)], "#a8b0c8")
    # telephone box with the clothes of a shy reporter
    p.rect(5, 82, 30, 62, "#14305a"); p.rect(7, 84, 26, 58, "#3a7ac0"); p.rect(9, 92, 22, 48, "#d8f4ff"); p.rect(7, 84, 26, 6, "#ffffff"); p.rect(10, 86, 20, 2, "#3a7ac0"); p.shade([(9, 92), (31, 92), (31, 140), (9, 140)], "#8ac8f0", 6); p.rect(19, 92, 2, 48, "#3a7ac0"); p.rect(9, 108, 22, 2, "#3a7ac0"); p.rect(9, 124, 22, 2, "#3a7ac0"); p.rect(3, 142, 34, 4, "#14305a"); p.rect(3, 80, 34, 3, "#5a9ae0")
    p.rect(23, 95, 6, 11, "#2a2a3a"); p.rect(24, 97, 4, 3, "#c4ccd8"); p.line([(24, 104), (22, 114), (27, 118)], INK); p.line([(12, 95), (17, 105)], "#ffffff", 2)
    p.poly([(16, 126), (30, 124), (46, 132), (52, 144), (22, 147), (14, 140)], "#4a5068"); p.poly([(24, 126), (34, 127), (40, 144), (28, 145)], "#ffffff"); p.line([(31, 128), (36, 144)], "#c82a3a", 3); p.line([(17, 130), (24, 146)], "#2a2e44"); p.line([(38, 129), (50, 143)], "#2a2e44")
    p.oval(18, 122, 10, 3, "#4a4e64"); p.poly([(11, 121), (12, 113), (18, 115), (24, 113), (25, 121)], "#6a708a"); p.rect(11, 119, 15, 2, "#1c1e30")
    p.d.rounded_rectangle((48, 130, 59, 139), 2, fill="#c8ecff", outline=INK, width=2); p.d.rounded_rectangle((63, 130, 74, 139), 2, fill="#c8ecff", outline=INK, width=2); p.line([(59, 133), (63, 133)], INK, 2); p.line([(74, 132), (79, 138)], INK, 2); p.line([(48, 132), (45, 138)], INK, 2); p.line([(51, 136), (54, 132)], "#ffffff"); p.line([(66, 136), (69, 132)], "#ffffff")
    # crystals of ice, the green one glows
    for x, y, h, w, l in ((74, 128, 34, 7, 8), (84, 130, 52, 9, 3), (95, 130, 42, 9, -4), (90, 144, 30, 8, 6), (78, 146, 20, 6, -5)):
        x0 = x + l; p.poly([(x - w / 2, y), (x0 - w / 2, y - h), (x0, y - h - 6), (x0 + w / 2, y - h + 2), (x + w / 2, y)], "#a8e4fc"); p.poly([(x + 1, y), (x0 + 1, y - h - 3), (x0 + w / 2, y - h + 2), (x + w / 2, y)], "#5a9ad8"); p.line([(x - w / 2, y), (x0 - w / 2, y - h), (x0, y - h - 6)], "#ffffff")
    p.glow(88, 142, 15, "#5cf07a", .9); p.poly([(82, 150), (84, 134), (88, 128), (93, 134), (93, 150)], "#3ad86a"); p.poly([(88, 150), (88, 128), (93, 134), (93, 150)], "#1a8a4a"); p.line([(84, 148), (86, 135)], "#d8ffd8")
    return p


def dark_knight():  # Batman
    p = Poster(136)
    p.sky(["#0a0a20", "#1a1c44", "#3a3a6e", "#6a5a8a"], 0, 110); p.glow(62, 32, 44, "#a8a0d8", .5); moon(p, 62, 32, 22, "#f4f0d8", "#d8d0b0")
    # gothic city
    k0, k1, k2 = "#34345e", "#1e1e3e", "#0e0c1e"
    for x, h, w in ((6, 60, 12), (30, 44, 12), (50, 38, 11), (72, 46, 12), (92, 66, 12)):
        p.rect(x - w // 2, 108 - h, w, h, k0); p.poly([(x - w // 2 - 1, 108 - h), (x + w // 2 + 1, 108 - h), (x, 108 - h - 16)], k0)
        for u in (-1, 1):
            p.line([(x + u * w // 2, 108 - h), (x + u * w // 2, 100 - h)], k0, 2)
    for x, h, w in ((-2, 54, 14), (18, 40, 14), (62, 28, 14), (84, 42, 14), (101, 36, 12)):
        p.rect(x - w // 2, 112 - h, w, h, k1); p.poly([(x - w // 2, 112 - h), (x + w // 2, 112 - h), (x, 112 - h - 12)], k1)
        for y in range(116 - h, 106, 8):
            for u in (-4, 1):
                if p.r.random() < .7: p.rect(x + u, y, 2, 4, "#ffc85a"); p.dot(x + u, y - 1, "#ffc85a")
    # masked man on a stone figure, cape in the wind
    p.poly([(0, 84), (24, 84), (34, 88), (44, 86), (50, 90), (48, 95), (40, 95), (30, 98), (0, 104)], "#4a4866"); p.poly([(0, 92), (30, 94), (40, 95), (30, 98), (0, 104)], "#24223c"); p.line([(0, 84), (24, 84), (34, 88), (44, 86)], "#8a88b0"); p.oval(49, 87, 4, 4, "#4a4866"); p.dot(51, 86, "#ff5a3e"); p.poly([(46, 84), (43, 78), (49, 83)], "#4a4866"); p.line([(50, 90), (55, 91)], "#24223c", 2); p.poly([(28, 85), (18, 70), (38, 84)], "#34325a")
    c = "#0a0818"; cl = "#34325c"
    p.poly([(30, 46), (42, 46), (50, 56), (56, 74), (68, 80), (60, 82), (64, 90), (52, 84), (46, 88), (42, 82), (34, 88), (22, 84), (22, 62)], c); p.line([(30, 47), (23, 62), (23, 82)], cl); p.line([(42, 48), (50, 62), (56, 76)], cl); p.line([(38, 56), (42, 80)], cl)
    p.poly([(29, 84), (30, 62), (38, 62), (38, 84)], "#16142a"); p.rect(29, 66, 10, 2, "#d8a82e"); p.rect(32, 66, 3, 3, "#ffe08a")
    p.poly([(29, 46), (29, 36), (30, 27), (33, 33), (38, 33), (41, 27), (42, 36), (42, 46), (38, 50), (33, 50)], c); p.poly([(33, 42), (41, 42), (40, 47), (37, 49), (34, 47)], "#e0b088"); p.line([(36, 46), (39, 46)], "#7a3a34"); p.line([(33, 39), (35, 40)], "#ffffff"); p.line([(38, 40), (40, 39)], "#ffffff"); p.line([(29, 44), (29, 36), (30, 29)], cl)
    # parade balloon with a grin, money rains down
    p.line([(85, 66), (80, 104)], "#c8c0e0"); ball(p, 84, 54, 13, 14, ["#ffffff", "#e8e0f0", "#a898c0"]); p.poly([(72, 50), (71, 40), (78, 37), (84, 34), (92, 37), (97, 42), (96, 50), (90, 43), (80, 43)], "#3ab85a"); p.line([(76, 41), (84, 37)], "#8af08a"); p.line([(77, 48), (81, 47)], INK, 2); p.line([(87, 47), (91, 48)], INK, 2); p.oval(84, 53, 2, 2, "#c8b0d0"); p.poly([(74, 56), (79, 59), (89, 59), (94, 56), (90, 64), (84, 66), (78, 64)], "#d8203a"); p.poly([(77, 59), (91, 59), (88, 62), (80, 62)], "#ffffff")
    for x in (80, 84, 88):
        p.dot(x, 60, "#a898c0"); p.dot(x, 61, "#a898c0")
    # wet street, long black car with a jet of flame
    p.sky(["#3a2a5a", "#1c1636", "#0a0818"], 108, H); p.rect(0, 108, W, 2, "#6a5a8a")
    p.glow(92, 122, 15, "#ff8a1e", .9, .6); p.poly([(80, 118), (100, 113), (94, 119), (100, 122), (94, 125), (100, 130), (80, 127)], "#ff8a1e"); p.poly([(80, 120), (92, 120), (88, 123), (92, 125), (80, 125)], "#fff0a0")
    p.poly([(2, 124), (8, 119), (28, 116), (42, 115), (48, 109), (58, 109), (66, 114), (76, 114), (86, 107), (83, 118), (83, 129), (4, 129)], "#14121f"); p.poly([(44, 115), (49, 110), (57, 110), (62, 115)], "#5a6a9a"); p.line([(8, 119), (28, 116), (42, 115), (48, 109), (58, 109), (66, 114), (76, 114), (86, 107)], "#8a88b8"); p.line([(6, 125), (80, 125)], "#4a4870"); p.rect(3, 121, 4, 2, "#fff6c8"); p.shade([(3, 120), (0, 118), (0, 128), (3, 124)], "#fff6c8", 9); p.oval(6, 125, 2, 3, "#5a5880")
    for x in (20, 70):
        p.d.chord((x - 10, 115, x + 10, 135), 180, 360, fill="#2a2840"); p.oval(x, 129, 7, 6, "#050410"); p.oval(x, 129, 3, 3, "#8a88a8"); p.dot(x, 129, INK)
    p.shade([(4, 135), (84, 135), (80, 140), (8, 140)], "#5a4a8a", 5); ripples(p, 136, 149, "#ff9a4a", 7, 8, 60, 98); ripples(p, 136, 149, "#6a5aa8", 14)
    # purple glove with cards, a white grin on the top one
    for d, x in ((0, 52), (1, 60), (2, 68)):
        l = (d - 1) * 5; p.poly([(x - 7, 145), (x + 7, 145 + l * .4), (x + 7 + l, 122 + l * .4), (x - 7 + l, 122)], "#1c1430"); p.poly([(x - 6, 144), (x + 6, 144 + l * .4), (x + 6 + l, 123 + l * .4), (x - 6 + l, 123)], "#fffbf0")
        if d < 2: p.dot(x - 4 + l, 126, "#d8203a"); p.rect(x - 5 + l, 125, 3, 3, "#d8203a" if d else INK)
    p.poly([(68, 127), (72, 124), (74, 128), (77, 124), (79, 129), (77, 132), (69, 131)], "#8a3ac8"); p.dot(72, 123, "#ffcf4a"); p.dot(77, 123, "#ffcf4a"); p.oval(73, 134, 4, 4, "#ffffff"); p.line([(69, 131), (77, 131)], "#3ab85a", 2); p.dot(71, 134, INK); p.dot(75, 134, INK); p.line([(70, 136), (73, 138), (76, 136)], "#d8203a", 2)
    g, gd = "#8a4ac0", "#5a2a8a"
    p.poly([(52, 150), (54, 143), (72, 143), (76, 150)], g)
    for x in (54, 59, 64, 69):
        p.line([(x, 148), (x + 1, 139)], gd, 5); p.line([(x, 148), (x, 139)], g, 3); p.dot(x, 138, "#c89af0")
    for x, y in ((10, 30), (22, 14), (56, 8), (90, 22), (72, 74), (14, 64), (58, 98), (94, 88), (30, 104), (42, 20), (6, 142), (30, 143)):
        p.poly([(x, y), (x + 5, y - 2), (x + 7, y + 1), (x + 2, y + 3)], "#7ac88a"); p.dot(x + 3, y + 1, "#1f6a3a"); p.dot(x + 4, y, "#1f6a3a")
    return p


def guardians():
    p = Poster(137)
    p.sky(["#140a34", "#4a1a7a", "#b8308a", "#ff7a6a", "#ffc87a"], 0, 112); p.stars(90, 100)
    for x, y, r, c in ((22, 30, 26, "#3a6af0"), (80, 24, 24, "#ff5ac8"), (56, 56, 28, "#ffb05a")):
        p.glow(x, y, r, c, .55)
    ball(p, 84, 18, 11, 11, ["#d8fff0", "#4ad0c8", "#1a6a9a", "#142a5a"]); p.oval(84, 19, 18, 3, None, "#ffe0a0"); p.oval(84, 16, 9, 6, "#4ad0c8"); p.shade([(76, 8), (92, 8), (94, 18), (74, 18)], "#8af0e0", 7)
    # orange and blue bird of a ship
    p.poly([(28, 20), (6, 8), (2, 18), (16, 27), (26, 28)], "#2a5ab8"); p.poly([(28, 20), (6, 8), (10, 16)], "#ff9a2e"); p.poly([(34, 20), (56, 6), (60, 16), (46, 26), (36, 28)], "#1c3a8a"); p.poly([(34, 20), (56, 6), (52, 15)], "#ff9a2e"); p.poly([(24, 26), (28, 14), (31, 10), (34, 14), (38, 26), (31, 33)], "#ff8a1e"); p.poly([(31, 10), (34, 14), (38, 26), (31, 33)], "#c8501e"); p.poly([(28, 18), (31, 13), (34, 18), (33, 23), (29, 23)], "#8ae8ff"); p.glow(31, 35, 7, "#8ae8ff", .9)
    # five friends: tree, warrior, man in a mask, green woman, raccoon
    # tree being
    b, bl, bd = "#8a5a34", "#c08a54", "#4e2e1c"
    p.poly([(12, 114), (14, 90), (10, 70), (14, 60), (30, 60), (34, 72), (30, 92), (33, 114)], b); p.line([(13, 64), (6, 80), (7, 98), (4, 106)], b, 6); p.line([(31, 64), (38, 74)], b, 6); p.poly([(15, 60), (15, 44), (13, 36), (17, 40), (19, 33), (22, 39), (26, 34), (27, 40), (31, 38), (29, 46), (29, 60)], b)
    for x in range(12, 33, 4):
        p.line([(x, 112), (x + 1, 90), (x - 1, 66)], bd if x % 8 else bl)
    p.shade([(24, 40), (30, 40), (34, 72), (32, 112), (25, 112)], bd, 6); p.line([(5, 82), (6, 98)], bl); p.oval(19, 50, 2, 2, INK); p.oval(26, 50, 2, 2, INK); p.dot(19, 50, "#ffffff"); p.dot(26, 50, "#ffffff"); p.line([(20, 56), (25, 56)], bd); p.line([(16, 46), (20, 47)], bd); p.line([(28, 46), (25, 47)], bd)
    for x, y in ((12, 62), (32, 62), (14, 38), (30, 40), (7, 84), (28, 78), (14, 96)):
        p.rect(x, y, 2, 2, "#6ad05a"); p.dot(x + 2, y - 1, "#b0f07a")
    # warrior with red patterns
    g, gd, rr = "#8aa0a0", "#56706e", "#c8302e"
    p.poly([(68, 114), (70, 88), (92, 88), (95, 114)], "#2a3a5a"); p.poly([(66, 66), (72, 60), (90, 60), (97, 66), (92, 90), (71, 90)], g); p.shade([(84, 60), (90, 60), (97, 66), (92, 90), (84, 90)], gd, 9); p.line([(68, 67), (63, 78), (72, 84)], g, 6); p.line([(95, 67), (98, 80), (90, 85)], gd, 6); p.line([(66, 82), (84, 80)], g, 5); p.oval(81, 50, 7, 9, g); p.shade([(82, 42), (90, 42), (88, 58), (82, 58)], gd, 6); p.line([(76, 48), (80, 49)], INK); p.line([(83, 49), (87, 48)], INK); p.line([(78, 55), (84, 55)], "#3a4a4a"); p.rect(69, 88, 24, 3, "#8a5a34")
    for pts in ([(81, 41), (81, 46)], [(75, 44), (76, 52)], [(87, 44), (86, 52)], [(72, 64), (76, 70), (72, 76)], [(81, 64), (78, 72), (82, 76)], [(91, 64), (87, 71), (91, 78)], [(64, 74), (66, 80)]):
        p.line(pts, rr)
    # green woman
    q, qd = "#5cc86a", "#2f8a4a"
    p.poly([(61, 114), (61, 92), (72, 92), (74, 114)], "#1a1626"); p.poly([(60, 78), (74, 78), (72, 96), (62, 96)], "#3a2a4a"); p.line([(60, 79), (56, 90), (61, 96)], q, 4); p.line([(74, 79), (78, 90), (73, 96)], qd, 4); p.poly([(60, 78), (59, 66), (62, 62), (72, 62), (76, 67), (75, 80)], "#4a1030"); p.oval(67, 70, 4, 6, q); p.line([(61, 66), (59, 80)], "#d83a7a", 2); p.line([(73, 66), (76, 80)], "#d83a7a", 2); p.dot(65, 70, INK); p.dot(69, 70, INK); p.line([(66, 74), (68, 74)], "#1a5a34"); p.line([(66, 78), (67, 90)], "#8a7aa8")
    # man in a mask with red eyes, long red-brown coat, headphones
    k = "#7a2430"
    p.poly([(38, 114), (40, 74), (45, 70), (55, 70), (60, 74), (62, 114)], k); p.poly([(46, 70), (54, 70), (53, 114), (47, 114)], "#3a4a6a"); p.line([(46, 71), (46, 113)], "#c84a4a"); p.line([(54, 71), (54, 113)], "#4a121e"); p.line([(40, 76), (37, 90), (40, 100)], k, 5); p.line([(60, 76), (63, 90), (60, 98)], "#5a1622", 5); p.line([(50, 96), (50, 114)], INK); p.rect(45, 92, 11, 2, "#c8964a")
    p.poly([(43, 58), (44, 50), (50, 47), (56, 50), (57, 58), (55, 67), (50, 71), (45, 67)], "#6a7088"); p.poly([(50, 47), (56, 50), (57, 58), (55, 67), (50, 71)], "#3e4258"); p.oval(46, 58, 3, 3, INK); p.oval(54, 58, 3, 3, INK); p.oval(46, 58, 2, 2, "#ff3b2e"); p.oval(54, 58, 2, 2, "#ff3b2e"); p.dot(45, 57, "#ffd0a0"); p.dot(53, 57, "#ffd0a0"); p.poly([(47, 63), (53, 63), (52, 69), (48, 69)], "#c8a04a"); p.line([(48, 65), (52, 65)], INK); p.line([(48, 67), (52, 67)], INK)
    p.d.arc((40, 43, 60, 66), 190, 350, fill="#c4ccd8", width=2); p.oval(41, 57, 2, 4, "#ff8a1e"); p.oval(59, 57, 2, 4, "#ff8a1e")
    # raccoon on the shoulder of the tree
    f, fd = "#a87a54", "#5a3a2a"
    p.line([(32, 60), (39, 66), (40, 56), (37, 50)], f, 4); p.line([(38, 64), (41, 64)], fd, 2); p.line([(38, 57), (42, 57)], fd, 2)
    # a giant cassette as the stage
    p.poly([(4, 112), (96, 112), (99, 150), (1, 150)], "#1c1428"); p.poly([(5, 113), (95, 113), (98, 149), (2, 149)], "#4a4460"); p.line([(5, 113), (95, 113)], "#a8a0c8"); p.rect(9, 117, 82, 24, "#fff0d0"); p.rect(9, 117, 82, 4, "#ff5a4a"); p.rect(9, 121, 82, 2, "#ff9a3a"); p.rect(9, 123, 82, 2, "#ffd23f"); p.rect(9, 137, 82, 4, "#4ac8c0")
    p.d.rounded_rectangle((22, 126, 77, 139), 5, fill="#2a2238"); p.rect(38, 128, 24, 9, "#8a5a3a"); p.rect(38, 128, 12, 9, "#5a3424"); p.shade([(38, 128), (61, 128), (61, 131), (38, 131)], "#ffffff", 5)
    for x in (31, 69):
        p.oval(x, 132, 6, 6, "#ffffff"); p.oval(x, 132, 4, 4, "#2a2238")
        for a in range(0, 360, 60):
            p.dot(round(x + 4 * cos(a * pi / 180)), round(132 + 4 * sin(a * pi / 180)), "#ffffff")
    p.poly([(22, 150), (26, 143), (74, 143), (78, 150)], "#6a6488"); p.oval(34, 147, 2, 2, INK); p.oval(66, 147, 2, 2, INK); p.rect(48, 146, 4, 3, INK)
    for x, y in ((6, 116), (94, 116), (5, 145), (95, 145)):
        p.oval(x, y, 1, 1, "#c4ccd8")
    # raccoon stands in front, orb glows in his paw
    x, y = 24, 112
    p.line([(x + 6, y - 3), (x + 13, y - 5), (x + 14, y - 13)], f, 5)
    for a, c in ((-4, fd), (-9, fd)):
        p.line([(x + 11, y + a), (x + 16, y + a - 1)], c, 2)
    p.poly([(x - 6, y), (x - 6, y - 14), (x + 6, y - 14), (x + 6, y)], "#e8702e"); p.line([(x, y - 14), (x, y)], "#8a3a1e"); p.rect(x - 6, y - 5, 12, 2, "#3a2a3a"); p.oval(x, y - 19, 8, 6, f); p.poly([(x - 8, y - 20), (x - 8, y - 29), (x - 2, y - 24)], fd); p.poly([(x + 8, y - 20), (x + 8, y - 29), (x + 2, y - 24)], fd); p.poly([(x - 8, y - 20), (x - 2, y - 21), (x - 2, y - 17), (x - 7, y - 16)], "#2a1c1c"); p.poly([(x + 8, y - 20), (x + 2, y - 21), (x + 2, y - 17), (x + 7, y - 16)], "#2a1c1c"); p.dot(x - 4, y - 19, "#ffffff"); p.dot(x + 4, y - 19, "#ffffff"); p.oval(x, y - 16, 3, 2, "#f4e8dc"); p.dot(x, y - 17, INK); p.dot(x + 1, y - 17, INK); p.line([(x - 8, y - 22), (x - 3, y - 23)], "#f4e8dc"); p.line([(x + 8, y - 22), (x + 3, y - 23)], "#f4e8dc")
    p.line([(x - 5, y - 12), (x - 12, y - 14)], f, 4); p.glow(x - 14, y - 18, 11, "#d86aff", .9); ball(p, x - 14, y - 18, 5, 5, ["#ffffff", "#e88aff", "#8a2ac8"])
    return p


def iron_hero():
    p = Poster(138)
    # workshop above the sea
    p.sky(["#1a2a4a", "#24344e", "#16202e"], 0, 116); p.rect(0, 0, W, 8, "#0e1622")
    for x in (14, 50, 86):
        p.rect(x - 9, 4, 18, 3, "#e8fbff"); p.shade([(x - 9, 7), (x + 9, 7), (x + 20, 44), (x - 20, 44)], "#5a8ab0", 3)
    p.rect(4, 18, 92, 46, "#0c121c"); 
    p.sky(["#ff9a5a", "#ffc88a", "#ffe8b8"], 20, 48, 6, 94); p.oval(74, 44, 9, 9, "#fff8dc"); p.rect(6, 48, 88, 14, "#3a7a9a"); ripples(p, 49, 61, "#ffe0a8", 24, 7, 8, 86); p.poly([(6, 62), (6, 36), (16, 34), (24, 42), (30, 52), (34, 62)], "#6a4a4a"); p.rect(8, 28, 15, 3, "#ffffff"); p.oval(15, 33, 9, 3, "#e8ecf4"); p.rect(8, 33, 15, 1, "#5ac8e8")
    for x in (34, 65):
        p.rect(x, 18, 2, 46, "#0c121c")
    # sports car, glowing screens
    p.sky(["#3a4a5e", "#1c2838"], 104, H)
    car(p, 1, 116, 34, "#c8202e", "#9ae0ff"); p.poly([(68, 116), (70, 96), (98, 96), (100, 116)], "#2a3a4e"); p.rect(67, 94, 33, 3, "#5a6c84")
    for x, y, w, h in ((72, 72, 24, 18), (3, 72, 22, 16)):
        p.d.rectangle((x, y, x + w, y + h), outline="#5ae0ff"); p.shade([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], "#1f7a9a", 5)
    p.oval(84, 81, 6, 6, None, "#8af0ff"); p.oval(84, 81, 3, 3, None, "#8af0ff"); p.line([(74, 88), (78, 84)], "#8af0ff"); p.line([(90, 78), (95, 74)], "#8af0ff"); p.line([(5, 84), (9, 80), (12, 85), (16, 75), (19, 82), (23, 81)], "#8af0ff")
    # platform with rings of light
    p.oval(50, 142, 34, 7, "#0c121c"); p.oval(50, 141, 32, 6, "#5a6c84"); p.oval(50, 141, 26, 4, "#8af0ff"); p.oval(50, 141, 22, 3, "#e8fbff")
    # armour in red and gold
    k, r, rl, rd, g, gl, gd = "#22080e", "#c81e2e", "#ff6a5a", "#7a0e1e", "#e8a82e", "#ffe08a", "#96601a"
    p.glow(50, 76, 34, "#5ae0ff", .35)
    for s in (-1, 1):
        f = lambda x: 50 + s * x; lit, mid, low = (rl, r, rd) if s < 0 else (r, rd, rd)
        p.poly([(f(2), 106), (f(13), 104), (f(14), 122), (f(13), 138), (f(16), 143), (f(3), 143), (f(3), 122)], k); p.poly([(f(3), 106), (f(12), 105), (f(12), 119), (f(4), 119)], g if s < 0 else gd); p.poly([(f(4), 122), (f(13), 122), (f(12), 137), (f(5), 137)], mid); p.line([(f(11), 123), (f(10), 136)], lit, 2); p.poly([(f(4), 138), (f(12), 138), (f(15), 142), (f(4), 142)], r); p.oval(f(8), 120, 4, 3, g)
        p.line([(f(20), 66), (f(25), 82), (f(23), 100)], k, 11); p.line([(f(20), 66), (f(24), 80)], g if s < 0 else gd, 8); p.line([(f(25), 86), (f(23), 100)], mid, 9); p.line([(f(27), 86), (f(25), 98)], lit, 2); p.oval(f(25), 83, 5, 3, r); p.oval(f(22), 106, 5, 5, k); p.oval(f(22), 106, 4, 4, r); p.glow(f(22), 108, 9, "#8af0ff", .9); p.oval(f(22), 107, 2, 2, "#ffffff")
        p.oval(f(19), 61, 10, 9, k); ball(p, f(19), 61, 8.6, 7.6, [rl, r, rd] if s < 0 else ["#ff4a4a", r, rd]); p.line([(f(13), 66), (f(24), 66)], g)
    p.poly([(32, 58), (68, 58), (66, 80), (61, 92), (63, 106), (37, 106), (39, 92), (34, 80)], k); p.poly([(34, 60), (66, 60), (64, 78), (58, 84), (42, 84), (36, 78)], r); p.shade([(54, 60), (66, 60), (64, 78), (58, 84), (54, 84)], rd, 8); p.line([(35, 61), (48, 61)], rl, 2)
    p.poly([(42, 86), (58, 86), (59, 95), (57, 104), (43, 104), (41, 95)], g); p.shade([(51, 86), (58, 86), (59, 95), (57, 104), (51, 104)], gd, 8); p.line([(42, 90), (58, 90)], rd, 2); p.line([(42, 97), (58, 97)], rd, 2); p.poly([(44, 101), (56, 101), (52, 109), (48, 109)], r)
    p.glow(50, 71, 14, "#c8fbff", .9); p.oval(50, 71, 6, 6, "#4a6a7a"); p.oval(50, 71, 5, 5, "#8af0ff"); p.oval(50, 71, 3, 3, "#ffffff")
    # helmet, face plate lifted a little from its light
    p.poly([(37, 44), (38, 32), (43, 25), (57, 25), (62, 32), (63, 44), (60, 54), (55, 59), (45, 59), (40, 54)], k); p.poly([(39, 44), (40, 33), (44, 27), (56, 27), (60, 33), (61, 44), (58, 53), (54, 57), (46, 57), (42, 53)], r); p.poly([(56, 27), (60, 33), (61, 44), (58, 53), (54, 57), (56, 44)], rd); p.line([(41, 35), (45, 28), (51, 28)], rl, 2)
    p.poly([(43, 34), (47, 32), (47, 36), (53, 36), (53, 32), (57, 34), (57, 46), (54, 55), (46, 55), (43, 46)], g); p.poly([(53, 32), (57, 34), (57, 46), (54, 55), (52, 55), (53, 44)], gd); p.line([(44, 35), (44, 45)], gl); p.poly([(44, 42), (49, 44), (48, 45), (44, 44)], "#e8ffff"); p.poly([(56, 42), (51, 44), (52, 45), (56, 44)], "#e8ffff"); p.line([(43, 41), (49, 43)], k); p.line([(57, 41), (51, 43)], k); p.line([(47, 51), (53, 51)], k); p.line([(39, 40), (39, 47)], g, 2); p.line([(61, 40), (61, 47)], gd, 2)
    # robot arms at work, sparks fly
    for f in (lambda x: x, lambda x: 100 - x):
        for pts in ([(f(0), 46), (f(12), 42), (f(20), 54)], [(f(4), 146), (f(8), 126), (f(22), 122)]):
            p.line(pts, "#0c121c", 7); p.line(pts, "#a8b4c8", 5); p.line([(x, y - 1) for x, y in pts], "#e8f0fa")
            for x, y in pts[1:]:
                p.oval(x, y, 4, 4, "#0c121c"); p.oval(x, y, 3, 3, "#ff9a2e"); p.oval(x, y, 1, 1, "#0c121c")
        p.line([(f(20), 54), (f(26), 57)], "#c4ccd8", 2); p.line([(f(22), 122), (f(31), 124)], "#c4ccd8", 2)
    for x, y in ((27, 57), (69, 124)):
        p.glow(x, y, 7, "#ffd23f", .8); sparkle(p, x, y, 3)
        for _ in range(12):
            a, q = p.r.uniform(0, 6.28), p.r.uniform(4, 11); p.dot(round(x + q * cos(a)), round(y + q * sin(a)), "#fff0a0")
    return p


def ape_planet():
    p = Poster(139)
    p.sky(["#2a5a9a", "#6aa8c8", "#c8d8b8", "#ffe0a0"], 0, 84); p.oval(24, 30, 11, 11, "#fffbe0"); p.glow(24, 30, 26, "#fffbe0", .6)
    # rock face with riders on top
    for pts, c in (([(58, 96), (60, 62), (56, 46), (64, 34), (76, 36), (82, 30), (100, 28), (100, 96)], "#a8683e"), ([(70, 96), (74, 66), (70, 48), (78, 38), (88, 40), (100, 34), (100, 96)], "#c88a54"), ([(86, 96), (88, 70), (84, 54), (92, 44), (100, 46), (100, 96)], "#8a5234")):
        p.poly(pts, c)
    for y in range(44, 92, 7):
        p.line([(62 + y % 5, y), (74, y + 2)], "#7a4630"); p.line([(78, y + 3), (92, y)], "#7a4630")
    def rider(x, y, c, flip=1):
        h = "#3a2218"; f = lambda q: x + q * flip
        p.oval(f(0), y - 10, 8, 4, h); p.line([(f(6), y - 11), (f(11), y - 18)], h, 4); p.poly([(f(9), y - 21), (f(17), y - 15), (f(15), y - 13), (f(9), y - 16)], h); p.dot(round(f(12)), y - 18, "#ffffff")
        for q, e in ((-6, -7), (-3, -4), (4, 5), (7, 9)):
            p.line([(f(q), y - 8), (f(e), y)], h, 2)
        p.line([(f(-7), y - 12), (f(-11), y - 5)], h, 2); p.poly([(f(-3), y - 12), (f(-2), y - 22), (f(4), y - 22), (f(4), y - 12)], c); p.line([(f(2), y - 20), (f(8), y - 16)], c, 2); p.oval(f(1), y - 25, 4, 4, "#1c120e"); p.oval(f(3), y - 24, 2.4, 2.6, "#c89a78"); p.dot(round(f(4)), y - 25, INK); p.line([(f(1), y - 12), (f(3), y - 6)], "#4a3a2a", 2)
    rider(74, 36, "#7a4ac0", -1); rider(92, 30, "#c8762e", -1)
    # sea and the crowned head of a green statue, up to the chest in the sand
    p.sky(["#3a8ab0", "#5ab0c0", "#a8dcd0"], 78, 104); ripples(p, 80, 100, "#e8fff4", 34, 10, 0, 62)
    p.sky(["#f0d090", "#d8a860", "#a87444"], 100, H); p.poly([(0, 104), (22, 100), (50, 104), (100, 92), (100, 110), (0, 110)], "#f0d090")
    m, ml, md, mk = "#6ab09a", "#a8dcc4", "#3e7a70", "#24504e"
    p.r.seed(3)
    t = lambda x, y: (x * .97 + y * .2 - 13, y * .97 - x * .2 + 11)  # leaning statue
    def tp(pts, c): p.poly([t(*q) for q in pts], c)
    def tl(pts, c, w=1): p.line([t(*q) for q in pts], c, w)
    for x, h, u in ((22, 14, -13), (28, 18, -7), (35, 20, 0), (42, 18, 7), (48, 14, 13)):
        tp([(x - 2, 56), (x + 2, 56), (x + u * .6, 54 - h)], m); tl([(x - 1, 55), (x + u * .6, 54 - h)], ml)
    tp([(19, 60), (20, 53), (50, 53), (51, 60)], m); tl([(20, 53), (50, 53)], ml); tl([(19, 60), (51, 60)], md, 2)
    for x in range(23, 50, 5):
        tl([(x, 56), (x + 1, 56)], mk, 2)
    tp([(21, 61), (49, 61), (52, 74), (50, 96), (20, 96), (18, 74)], md)
    for x in (21, 24, 46, 49):
        tl([(x, 62), (x + (1 if x < 35 else -1), 74), (x, 92)], m, 1)
    tp([(25, 61), (45, 61), (46, 76), (42, 86), (35, 90), (28, 86), (24, 76)], m); tp([(37, 61), (45, 61), (46, 76), (42, 86), (36, 90)], md); p.shade([t(*q) for q in [(35, 61), (45, 61), (46, 76), (42, 86), (35, 90)]], m, 7)
    tl([(26, 67), (32, 66)], mk, 2); tl([(38, 66), (44, 67)], mk, 2); tl([(27, 70), (32, 70)], mk, 2); tl([(39, 70), (44, 70)], mk, 2); tl([(34, 66), (34, 77), (37, 77)], ml); tl([(37, 67), (38, 77)], mk); tl([(31, 82), (39, 82)], mk, 2); tl([(32, 84), (38, 84)], ml); tl([(26, 62), (26, 75), (29, 84)], ml)
    tp([(6, 112), (10, 98), (24, 90), (46, 90), (60, 98), (66, 112)], m)
    for x in range(12, 64, 6):
        tl([(x, 114), (35 + (x - 35) * .4, 91)], md if x % 4 else ml, 2)
    # raised arm with a torch, broken off, further out
    p.poly([(4, 104), (0, 78), (8, 76), (12, 104)], md); p.poly([(4, 104), (0, 78), (3, 77), (7, 104)], m); p.poly([(-2, 78), (12, 74), (11, 70), (-3, 73)], ml); p.poly([(0, 72), (3, 60), (6, 64), (9, 71)], "#e8b84a"); p.line([(3, 62), (4, 70)], "#fff0a0")
    # sand drifts over it, surf
    p.poly([(0, 114), (0, 101), (14, 103), (24, 110), (44, 112), (62, 104), (80, 100), (100, 100), (100, 116), (0, 118)], "#f0d090"); p.sky(["#f0d090", "#d8a860", "#a87444"], 114, H)
    p.line([(0, 102), (14, 104), (24, 111), (44, 113), (62, 105), (80, 101)], "#fff2c8")
    for y in (124, 133, 143):
        p.line([(0, y), (30, y + 2), (60, y - 1), (100, y + 2)], "#c0905a")
    # traveller on his knees in rags, woman on a horse, foot prints
    s, sd = "#d89a6a", "#9a6040"
    p.line([(56, 126), (66, 128), (70, 134)], s, 5); p.line([(54, 126), (52, 134), (62, 135)], sd, 5); p.poly([(48, 122), (60, 120), (63, 128), (49, 130)], "#7a5a3a"); p.poly([(47, 108), (57, 106), (60, 121), (50, 124)], s); p.shade([(52, 107), (57, 106), (60, 121), (54, 123)], sd, 6); p.line([(48, 109), (40, 118), (42, 130)], s, 4); p.line([(56, 109), (62, 120), (54, 131)], sd, 4); p.oval(48, 102, 5, 5, "#c89a54"); p.poly([(43, 102), (46, 106), (50, 107), (48, 109), (43, 107)], s); p.line([(45, 98), (51, 98)], "#f0c87a")
    p.shade([(38, 133), (72, 133), (76, 138), (40, 138)], "#7a4a30", 8)
    for i in range(7):
        p.oval(74 + i * 4, 134 + i * 2 + (i % 2) * 3, 1.6, 1, "#9a6a40")
    # doll of a little girl and glasses lie in the sand
    p.oval(16, 134, 5, 5, "#f4d0b0"); p.poly([(10, 134), (11, 128), (16, 126), (21, 129), (22, 136), (19, 131), (13, 130)], "#e8b84a"); p.dot(14, 134, INK); p.dot(18, 134, INK); p.poly([(14, 139), (19, 139), (27, 146), (12, 148)], "#d8486a"); p.line([(13, 141), (6, 144)], "#f4d0b0", 2); p.line([(21, 140), (28, 138)], "#f4d0b0", 2); p.line([(18, 146), (20, 150)], "#f4d0b0", 2); p.line([(14, 142), (22, 144)], "#ffffff")
    return p


def flash():
    p = Poster(140)
    # sky of paint clouds in all colours
    cols = ["#5a0c2a", "#b01e2e", "#ff5a2e", "#ffb03a", "#ffe88a", "#ff7a5a", "#c82a6a", "#5a1a7a"]
    for y in range(H):
        for x in range(W):
            v = (y / 22 + 1.1 * sin(x / 15 + y / 34) + .7 * sin(x / 7 - y / 19) + 2) % 8; i = int(v); p.dot(x, y, cols[(i + (v - i > (BAYER[y % 4][x % 4] + .5) / 16)) % 8])
    ball(p, 82, 16, 13, 13, ["#d8ffc8", "#4ac88a", "#1a6a7a", "#1c1a5a"]); p.d.arc((63, 9, 101, 25), 0, 180, fill="#fff0b0"); ball(p, 58, 8, 4, 4, ["#ffffff", "#b08ae0", "#4a2a7a"])
    # city that floats on a disc
    p.glow(28, 42, 30, "#fff6c0", .5)
    p.poly([(4, 48), (52, 48), (40, 56), (32, 66), (28, 74), (24, 66), (16, 56)], "#6a3a5a"); p.poly([(28, 48), (52, 48), (40, 56), (32, 66), (28, 74)], "#3a1a3e"); p.oval(28, 48, 25, 4, "#e8b84a"); p.oval(28, 47, 23, 3, "#ffe08a")
    for x, h, w in ((10, 12, 6), (18, 22, 7), (28, 34, 8), (38, 20, 7), (46, 10, 5)):
        p.rect(x - w // 2, 47 - h, w, h, "#f0c04a"); p.rect(x + w // 2 - 2, 47 - h, 2, h, "#a86a1e"); p.oval(x - .5, 47 - h, w * .6, w * .55, "#d8302e"); p.line([(x, 47 - h - 3), (x, 47 - h - 9)], "#ffe88a"); p.rect(x - 1, 51 - h, 2, 4, "#7a1a3a"); p.rect(x - 1, 41, 2, 4, "#7a1a3a")
    # winged men
    for x, y, k in ((64, 38, .95), (85, 54, 1.25)):
        p.glow(x, y - 2, 21 * k, "#5a0c3a", 1.5, .8)
        for s in (-1, 1):
            p.poly([(x + s * 2 * k, y - 4 * k), (x + s * 8 * k, y - 14 * k), (x + s * 14 * k, y - 11 * k), (x + s * 13 * k, y - 4 * k), (x + s * 10 * k, y - 5 * k), (x + s * 9 * k, y), (x + s * 6 * k, y - 2 * k), (x + s * 5 * k, y + 3 * k), (x + s * 2 * k, y)], "#fff2d0"); p.line([(x + s * 2 * k, y - 3 * k), (x + s * 8 * k, y - 13 * k), (x + s * 14 * k, y - 11 * k)], "#a8683a"); p.line([(x + s * 8 * k, y - 10 * k), (x + s * 9 * k, y - 1 * k)], "#d8b080")
        person(p, x, y + 11 * k, 19 * k, "#8a4a2a", la=(-.35, -.55), ra=(.32, -.9), ll=(-.15, .02), rl=(.02, .05), w=2); p.oval(x, y - 6 * k, 2.4 * k, 2.8 * k, "#ffcf4a"); p.dot(round(x), round(y - 5 * k), "#7a3a1e"); p.line([(x + 6 * k, y - 6 * k), (x + 6 * k, y - 13 * k)], "#ffcf4a", 2)
    # rocket in red and gold
    p.poly([(4, 104), (22, 84), (42, 75), (58, 74), (48, 84), (30, 96), (10, 108)], "#d8202e"); p.poly([(10, 108), (30, 96), (48, 84), (58, 74), (44, 92), (26, 104)], "#7a0e2e"); p.line([(8, 100), (22, 86), (42, 76), (56, 74)], "#ff9a7a", 2); p.poly([(50, 75), (64, 69), (55, 81)], "#ffcf4a"); p.poly([(22, 84), (14, 78), (4, 84), (2, 92), (12, 94)], "#ffcf4a"); p.poly([(26, 104), (30, 112), (20, 118), (12, 114), (14, 107)], "#e8941e"); p.poly([(18, 90), (8, 90), (0, 98), (0, 106), (12, 100)], "#ffe88a")
    for x, y in ((38, 82), (31, 87), (24, 93)):
        p.oval(x, y, 3, 3, "#ffcf4a"); p.oval(x, y, 2, 2, "#8af0ff"); p.dot(x - 1, y - 1, "#ffffff")
    p.glow(3, 109, 11, "#fff0a0", .9)
    # blond ball player with crossed arms, light flash behind him
    p.poly([(74, 72), (58, 100), (70, 100), (50, 134), (92, 94), (78, 94), (96, 72)], "#ffffff"); p.poly([(76, 75), (62, 98), (74, 98), (58, 124), (88, 96), (74, 96), (91, 75)], "#ffe14a")
    s, sd = "#f4c49a", "#c08860"
    p.poly([(48, 150), (50, 128), (58, 120), (76, 120), (85, 128), (87, 150)], "#d8202e"); p.shade([(72, 120), (76, 120), (85, 128), (87, 150), (74, 150)], "#8a1024", 9); p.poly([(61, 120), (73, 120), (67, 127)], s); p.line([(60, 120), (67, 128), (74, 120)], "#ffffff", 2); p.rect(63, 113, 8, 8, sd)
    p.oval(67, 106, 8, 10, s); p.shade([(69, 98), (76, 98), (75, 114), (69, 116)], sd, 5); p.poly([(58, 108), (57, 98), (61, 92), (69, 90), (77, 94), (78, 108), (75, 101), (68, 99), (61, 102)], "#ffe070"); p.line([(61, 96), (68, 93), (74, 96)], "#fffbd0"); p.line([(59, 100), (59, 107)], "#c89a34"); p.line([(62, 104), (65, 104)], "#8a5a24"); p.line([(69, 104), (73, 104)], "#8a5a24"); p.dot(64, 106, "#1f5aa8"); p.dot(71, 106, "#1f5aa8"); p.line([(67, 106), (67, 109)], sd); p.line([(64, 112), (70, 112)], "#a83a34")
    p.line([(51, 130), (50, 142), (66, 144)], s, 6); p.line([(84, 130), (86, 142), (70, 139)], sd, 6); p.line([(50, 128), (50, 135)], "#d8202e", 8); p.line([(48, 136), (54, 136)], "#ffffff", 2); p.line([(85, 128), (86, 135)], "#8a1024", 8); p.line([(82, 136), (89, 136)], "#ffffff", 2)
    p.oval(60, 141, 9, 6, "#4a1c12"); p.oval(60, 141, 8, 5, "#a8542a"); p.oval(58, 139, 5, 2, "#d8885a"); p.line([(56, 141), (64, 141)], "#ffffff"); p.line([(58, 140), (58, 142)], "#ffffff"); p.line([(60, 140), (60, 142)], "#ffffff"); p.line([(62, 140), (62, 142)], "#ffffff"); p.oval(68, 142, 3, 3, s)
    # emperor with a tall collar, hand with a ring
    p.poly([(0, 150), (0, 124), (6, 110), (2, 104), (20, 124), (38, 104), (34, 112), (42, 128), (44, 150)], "#5a0c1e"); p.poly([(2, 104), (20, 126), (38, 104), (33, 122), (20, 138), (7, 122)], "#d8a02e"); p.poly([(5, 109), (20, 128), (35, 109), (31, 121), (20, 134), (9, 121)], "#b01e2e"); p.oval(20, 116, 7, 9, "#e0b070"); p.poly([(12, 114), (12, 105), (20, 100), (28, 105), (28, 114), (25, 108), (20, 111), (15, 108)], "#1a0c14"); p.poly([(13, 104), (20, 92), (27, 104), (20, 107)], "#ffcf4a"); p.oval(20, 101, 2, 3, "#d8202e")
    p.line([(14, 112), (18, 114)], INK); p.line([(26, 112), (22, 114)], INK); p.dot(17, 116, INK); p.dot(23, 116, INK); p.line([(16, 121), (20, 119), (24, 121)], INK); p.poly([(18, 123), (22, 123), (20, 131)], INK); p.line([(15, 121), (15, 125)], INK); p.line([(25, 121), (25, 125)], INK)
    for y in (138, 145):
        p.line([(8, y), (20, y + 5), (32, y)], "#d8a02e")
    p.poly([(34, 150), (34, 140), (40, 138), (44, 142), (44, 150)], "#e0b070"); p.line([(36, 140), (34, 132)], "#e0b070", 3); p.line([(40, 139), (40, 131)], "#e0b070", 3); p.glow(40, 135, 7, "#ff3b4f", .8); p.oval(40, 135, 2, 2, "#ff3b4f"); p.dot(39, 134, "#ffffff")
    return p


PACK = [("stargate", stargate), ("star-trek", star_trek), ("the-fifth-element", fifth_element), ("jumanji", jumanji), ("the-mummy", mummy),
        ("edward-scissorhands", edward), ("beetlejuice", beetlejuice), ("galaxy-quest", galaxy_quest), ("big-hero-6", baymax), ("the-iron-giant", iron_giant),
        ("short-circuit", short_circuit), ("the-hitchhikers-guide-to-the-galaxy", hitchhiker), ("ready-player-one", ready_player_one), ("spider-man", spider_hero),
        ("superman", super_flight), ("batman", dark_knight), ("guardians-of-the-galaxy", guardians), ("iron-man", iron_hero), ("planet-of-the-apes", ape_planet), ("flash-gordon", flash)]
