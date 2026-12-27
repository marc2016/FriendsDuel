"""Fairy tales and animated films, 1937 until 2014."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def smooth(pts, closed=True, steps=8):
    """Soft curve through all points."""
    n, out = len(pts), []
    for i in range(n if closed else n - 1):
        a, b, c, d = (pts[(i + k) % n] if closed else pts[max(0, min(n - 1, i + k))] for k in (-1, 0, 1, 2))
        for s in range(steps):
            t = s / steps
            out.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return out if closed else out + [pts[-1]]


def blob(p, pts, c, shade=None, density=8):
    p.poly(smooth(pts), c)
    if shade:
        p.shade(smooth(pts), shade, density)


def tube(p, pts, r0, r1, c):
    """Soft line whose half width runs from r0 to r1."""
    way = smooth(pts, False, 14)
    for i, (x, y) in enumerate(way):
        r = r0 + (r1 - r0) * i / len(way)
        p.oval(x, y, r, r, c)


def curve(p, pts, c, w=1):
    p.line(smooth(pts, False), c, w)


def both(p, cx, pts, c):
    """A shape and its mirror image."""
    p.poly(pts, c); p.poly([(2 * cx - x, y) for x, y in pts], c)


def tufts(p, y0, y1, colours, n=60, x0=0, x1=W):
    for _ in range(n):
        x, y = p.r.randrange(x0, x1), p.r.randrange(y0, y1)
        c = p.r.choice(colours); p.line([(x, y), (x - 1, y - 2)], c); p.dot(x + 1, y - 1, c)


def bloom(p, x, y, c, m="#ffe14a"):
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        p.dot(x + dx, y + dy, c)
    p.dot(x, y, m)


def leafy(p, x, y, r, c, light, dark, n=9):
    """Crown of a broadleaf tree."""
    p.oval(x, y + r * .15, r, r * .8, dark)
    for i in range(n):
        a = i * 2 * pi / n
        p.oval(x + r * .62 * cos(a), y + r * .5 * sin(a), r * .42, r * .36, c)
    p.oval(x, y, r * .6, r * .5, c)
    for i in range(int(r * 2.4)):
        a, q = p.r.random() * 2 * pi, p.r.random() * r * .8
        lx, ly = x - r * .15 + q * cos(a), y - r * .2 + q * .7 * sin(a); p.line([(lx, ly), (lx + 1, ly)], light)


def snow_white():
    p = Poster(141)
    p.sky(["#2a2468", "#7a3f98", "#f0786a", "#ffd488"], 0, 70); p.glow(60, 44, 38, "#ffe8a0", .8); p.oval(60, 42, 21, 21, "#fff2c0")
    p.poly([(0, 70), (0, 44), (16, 30), (30, 46), (44, 58), (70, 58), (86, 38), (100, 50), (100, 72)], "#6a3a86")
    p.sky(["#3a6a4a", "#245038", "#16382c"], 62, H)
    # fallen tree as a bridge, the seven walk home with pick and lantern
    p.poly([(0, 57), (100, 53), (100, 63), (0, 68)], "#4a2a1e"); p.line([(0, 57), (100, 53)], "#a8683a", 2); p.line([(4, 63), (40, 61)], "#6a3e26"); p.line([(54, 59), (92, 58)], "#6a3e26")
    hats = ["#d8303e", "#3a8ad8", "#e8a02e", "#4aae54", "#a85ac8", "#e8702e", "#3ab8a8"]
    coats = ["#6a3a2a", "#3a3a5a", "#5a4a2a", "#4a2a4a", "#2a4a3a", "#3a4a6a", "#6a2a3a"]
    for i in range(7):
        x, y = 9 + i * 13, 56 - round(i * .5)
        p.line([(x + 4, y - 7), (x - 5, y - 16)], "#5a3a28"); p.line([(x - 8, y - 14), (x - 2, y - 17)], "#e8ecf4")
        p.rect(x - 3, y - 2, 3, 3, INK); p.rect(x + 1, y - 2, 3, 3, INK); p.oval(x, y - 5, 4, 4, coats[i]); p.rect(x - 4, y - 5, 9, 1, "#ffcf4a")
        p.oval(x + 1, y - 11, 3, 3, "#f0b890"); p.poly([(x - 2, y - 11), (x + 4, y - 10), (x + 4, y - 7), (x + 1, y - 4), (x - 2, y - 8)], "#ffffff" if i < 6 else "#f0b890")
        p.poly([(x - 4, y - 12), (x + 4, y - 12), (x + 1, y - 17), (x - 4, y - 20), (x - 6, y - 17)], hats[i]); p.dot(x + 4, y - 10, "#ff9a7a"); p.dot(x + 2, y - 11, INK)
    p.glow(95, 45, 9, "#fff2a0", 1); p.rect(94, 43, 3, 5, "#fff6c0"); p.line([(91, 46), (95, 42)], "#3a2418")
    # cottage between the trees
    for x, y, h in ((3, 112, 44), (14, 108, 32), (97, 110, 46), (86, 106, 34)):
        pine(p, x, y, h, "#0f3028")
    p.glow(48, 94, 30, "#ffd86a", .5); p.poly([(40, 112), (58, 112), (74, 128), (46, 128)], "#c8a878")
    p.rect(30, 90, 40, 23, "#f0dcb0"); p.rect(30, 90, 40, 2, "#b88a5a")
    for x in (30, 42, 57, 68):
        p.rect(x, 90, 2, 23, "#7a4a2a")
    p.rect(60, 69, 6, 12, "#8a7a80"); p.rect(59, 68, 8, 2, "#a89aa0");
    blob(p, [(24, 93), (30, 82), (40, 74), (54, 73), (68, 80), (77, 94), (64, 91), (50, 89), (36, 90)], "#a8683a", "#7a4426", 5)
    curve(p, [(27, 90), (38, 80), (54, 78), (68, 84)], "#d89a58"); curve(p, [(34, 88), (46, 83), (62, 85)], "#d89a58")
    p.rect(45, 98, 10, 15, "#7a3a1e"); p.d.chord((45, 93, 54, 103), 180, 360, fill="#7a3a1e"); p.rect(49, 95, 1, 18, "#4a2010"); p.dot(52, 105, "#ffcf4a"); p.dot(50, 99, "#ff8a9a")
    for x in (34, 60):
        p.rect(x, 97, 7, 8, "#ffe88a"); p.rect(x + 3, 97, 1, 8, "#7a4a2a"); p.rect(x, 100, 7, 1, "#7a4a2a"); p.rect(x - 1, 105, 9, 2, "#3a8a44"); p.dot(x + 1, 105, "#ff5a7a"); p.dot(x + 5, 105, "#ffe14a")
    # poisoned apple, big and shiny
    tufts(p, 116, H, ["#4a8a54", "#2f6a44", "#6aa85a"], 70)
    p.oval(28, 145, 20, 3, "#0f2a22")
    blob(p, [(28, 121), (37, 116), (46, 122), (46, 134), (38, 145), (28, 144), (18, 145), (10, 134), (10, 122), (19, 116)], "#e01a2e")
    blob(p, [(34, 122), (42, 119), (46, 126), (44, 136), (36, 144), (30, 143), (38, 134)], "#a80e2a"); blob(p, [(14, 124), (19, 120), (22, 122), (17, 127), (15, 133)], "#ff8a8a"); p.dot(16, 124, "#ffffff"); p.dot(17, 123, "#ffffff"); p.dot(16, 125, "#ffffff")
    curve(p, [(28, 122), (28, 115), (32, 110)], "#5a3420", 2); blob(p, [(31, 114), (38, 108), (46, 110), (39, 115)], "#5cc84a"); p.line([(33, 113), (43, 110)], "#2f8a3a")
    blob(p, [(20, 117), (28, 121), (37, 117), (36, 124), (34, 130), (32, 124), (28, 125), (26, 134), (23, 125), (19, 123)], "#9ae05a"); p.dot(26, 137, "#9ae05a")
    # talking mirror
    p.poly([(66, 149), (72, 138), (86, 138), (92, 149)], "#8a5a1e"); p.oval(79, 124, 17, 21, "#8a5a1e"); p.oval(79, 123, 16, 20, "#ffcf4a"); p.oval(79, 123, 12, 16, "#1f2a5a"); p.glow(79, 123, 15, "#3fc8a8", .9, 1.3); p.poly([(72, 105), (76, 107), (79, 100), (82, 107), (86, 105), (84, 110), (74, 110)], "#ffcf4a"); p.dot(79, 104, "#ff3b4f")
    p.oval(79, 123, 7, 10, "#c8f8dc"); both(p, 79, [(73, 120), (77, 121), (77, 123), (74, 123)], "#1f4a5a"); p.line([(79, 121), (78, 126), (80, 126)], "#6ab8a0"); p.line([(75, 130), (83, 130)], "#1f4a5a"); p.dot(79, 131, "#1f4a5a")
    p.line([(70, 114), (74, 109)], "#ffffff")
    for a in range(0, 360, 45):
        p.dot(round(79 + 14 * cos(a * pi / 180)), round(123 + 18 * sin(a * pi / 180)), "#a8701a")
    for x, y, c in ((53, 142, "#5ae0f0"), (60, 146, "#ff5a8a"), (50, 148, "#8af07a")):
        p.poly([(x - 3, y - 1), (x - 1, y - 3), (x + 2, y - 3), (x + 4, y - 1), (x, y + 3)], c); p.line([(x - 1, y - 2), (x + 1, y - 2)], "#ffffff")
    return p


def dumbo():
    p = Poster(142)
    p.sky(["#141450", "#2a2f8a", "#5a58c0", "#c88ad0"], 0, 112); p.stars(70, 84)
    # searchlights
    p.shade([(8, 112), (12, 112), (64, 0), (34, 0)], "#fff2b0", 4); p.shade([(90, 112), (94, 112), (72, 0), (40, 0)], "#fff2b0", 4)
    # bubbles full of pink elephants
    for x, y, r in ((11, 78, 10), (88, 10, 8), (90, 74, 8)):
        p.oval(x, y, r, r, "#4a3aa0", "#ffc8f0"); k = r / 11
        p.oval(x + 1 * k, y + 1 * k, 5 * k, 4 * k, "#ff6ab8"); p.oval(x - 4 * k, y - 1 * k, 3 * k, 3 * k, "#ff8ac8"); p.line([(x - 6 * k, y), (x - 8 * k, y + 3 * k), (x - 7 * k, y - 4 * k)], "#ff8ac8", max(1, round(1.6 * k)))
        for q in (-2, 1, 4):
            p.line([(x + q * k, y + 3 * k), (x + q * k, y + 7 * k)], "#ff6ab8", max(1, round(2 * k)))
        p.dot(x - r // 2, y - r // 2, "#ffffff"); p.dot(x - r // 2 + 1, y - r // 2 - 1, "#ffffff")
    # small elephant flies with its ears
    g, gd, gl, pk = "#8a9ac0", "#64729c", "#b0c0dc", "#f0a8c0"
    curve(p, [(40, 58), (33, 64), (34, 70)], gd, 1); p.line([(34, 70), (32, 73)], gd, 2)
    for s in (-1, 1):
        q = lambda pts: [(50 + s * (x - 50), y - 9 + (0 if s < 0 else -2)) for x, y in pts]
        blob(p, q([(43, 40), (30, 24), (12, 26), (2, 40), (4, 56), (12, 52), (20, 62), (28, 56), (42, 56)]), gd); blob(p, q([(43, 42), (31, 28), (14, 29), (5, 41), (7, 51), (13, 48), (21, 57), (28, 52), (42, 53)]), pk); p.shade(smooth(q([(43, 42), (36, 34), (30, 36), (24, 50), (28, 52), (42, 53)])), "#c87a9a", 7)
        curve(p, q([(40, 44), (26, 36), (12, 38)]), "#d88aa8"); curve(p, q([(40, 48), (28, 45), (20, 52)]), "#d88aa8")
    for pts in ([(43, 62), (38, 69), (33, 71)], [(57, 62), (62, 69), (67, 71)]):
        tube(p, pts, 4, 3.4, gd)
    blob(p, [(40, 46), (50, 43), (60, 46), (63, 57), (57, 66), (43, 66), (37, 57)], g, gd, 4)
    for pts, x in (([(42, 57), (36, 60), (33, 57)], 31), ([(58, 57), (64, 60), (67, 57)], 69)):
        tube(p, pts, 4, 3.6, g); p.line([(x - 2, 54), (x + 2, 53)], "#f4e8d8")
    p.oval(50, 36, 14, 13, g); p.oval(48, 28, 8, 4, gl); p.oval(41, 43, 4, 3, "#e8a0b8"); p.oval(60, 43, 4, 3, "#e8a0b8")
    for x in (44, 56):
        p.oval(x, 37, 3, 4, "#ffffff"); p.oval(x + (.5 if x < 50 else -.5), 38, 1.6, 2.4, "#1f3a7a"); p.dot(x, 36, "#ffffff"); p.line([(x - 3, 31), (x + 3, 30 if x < 50 else 32)], gd)
    tube(p, [(50, 43), (50, 52), (56, 58), (64, 55), (66, 48)], 4.5, 2, gl)
    for x, y in ((48, 49), (51, 54), (56, 57)):
        p.line([(x - 1, y), (x + 3, y - 1)], g)
    tube(p, [(66, 48), (72, 39), (82, 33)], .8, 2.6, "#14121e"); tube(p, [(74, 38), (80, 34)], 1.5, 2, "#3a3a5a"); p.line([(66, 48), (82, 33)], "#8a8ab0")
    # mouse on its head
    m = "#c89a6a"
    p.poly([(45, 24), (55, 24), (53, 17), (47, 17)], "#e8a02e"); curve(p, [(54, 23), (60, 22), (61, 17)], "#e8b0a0"); p.oval(50, 14, 4, 3.4, m)
    for x in (45, 55):
        p.oval(x, 9, 3, 3, m); p.oval(x, 9, 1.6, 1.6, "#ffb0c0")
    p.dot(48, 13, INK); p.dot(52, 13, INK); p.rect(49, 15, 2, 2, "#ff6a8a"); p.line([(46, 19), (41, 22)], m, 2); p.line([(54, 19), (59, 14)], m, 2)
    # the big top
    for a in range(7):
        x0, x1 = 14 + a * 72 / 7, 14 + (a + 1) * 72 / 7
        c = "#e8303e" if a % 2 == 0 else "#fff2dc"
        p.poly([(50 + (x0 - 50) * .12, 88), (50 + (x1 - 50) * .12, 88), (x1, 112), (x0, 112)], c); p.poly([(x0, 112), (x1, 112), (50 + (x1 - 50) * .94, 130), (50 + (x0 - 50) * .94, 130)], c)
        p.d.chord((x0, 107, x1, 117), 0, 180, fill="#ffcf4a")
    p.shade([(50, 88), (54, 88), (86, 112), (83, 130), (58, 130)], "#8a1a4a", 5); p.poly([(44, 130), (47, 116), (53, 116), (56, 130)], "#ffe98a")
    for x, y in ((50, 88), (22, 108), (78, 108)):
        p.line([(x, y), (x, y - 7)], "#ffcf4a"); p.poly([(x + 1, y - 8), (x + 7, y - 6), (x + 1, y - 4)], "#3fc8f0")
    p.line([(50, 81), (0, 98)], "#c8a8f0"); p.line([(50, 81), (100, 98)], "#c8a8f0")
    for i in range(1, 7):
        for s in (-1, 1):
            x, y = 50 + s * i * 8, 81 + i * 2.7; p.oval(x, y + 1, 1, 1, ["#ffe14a", "#ff7a9a", "#7af0a8"][i % 3])
    # circus train in front
    p.sky(["#3a7a4a", "#1f4a3a"], 130, H); p.rect(0, 146, W, 1, "#c4ccd8"); p.rect(0, 148, W, 2, "#4a2e1e")
    p.rect(4, 132, 17, 9, "#e8403e"); p.rect(16, 126, 9, 15, "#e8403e"); p.rect(18, 128, 5, 5, "#ffe98a"); p.rect(15, 124, 11, 2, "#ffcf4a"); p.rect(7, 126, 3, 6, "#3a5ad0"); p.rect(6, 125, 5, 2, "#ffcf4a"); p.rect(12, 129, 2, 3, "#ffcf4a"); p.poly([(4, 138), (0, 145), (5, 145)], "#ffcf4a"); cloud(p, 6, 120, 4, "#f0e0ff")
    for x, c in ((30, "#3a8ae0"), (54, "#f0a02e"), (78, "#4ab85a")):
        p.rect(x, 128, 20, 13, c); p.rect(x + 2, 130, 16, 9, "#241a3a"); p.rect(x - 1, 126, 22, 2, "#ffcf4a"); p.rect(x - 4, 140, 4, 1, INK)
    p.oval(40, 136, 5, 4, "#ffd06a"); p.oval(36, 134, 3, 3, "#c8702a"); p.dot(35, 134, INK); p.line([(63, 128), (64, 119)], "#ffc85a", 3); p.oval(62, 118, 3, 2, "#ffc85a"); p.dot(61, 117, INK); p.dot(65, 115, "#8a4a1e"); p.rect(62, 130, 5, 9, "#ffc85a"); p.oval(88, 135, 5, 4, "#ffffff"); p.line([(85, 132), (86, 139)], INK); p.line([(89, 131), (89, 139)], INK); p.line([(92, 132), (92, 138)], INK)
    for x in (30, 54, 78):
        for i in range(3, 17, 3):
            p.rect(x + i, 130, 1, 9, "#ffe8a0")
    for x in (8, 14, 21, 34, 46, 58, 70, 82, 94):
        p.oval(x, 143, 3, 3, INK); p.oval(x, 143, 1, 1, "#ffcf4a")
    return p


def cinderella():
    p = Poster(143)
    p.sky(["#0a1046", "#1f2f8a", "#4a5ad0", "#a8a0f0"], 0, 92); p.stars(70, 70); moon(p, 14, 16, 8, "#fffbe0", "#e0dcc0"); p.glow(50, 60, 40, "#c8d0ff", .5)
    # castle with the clock at twelve
    a, b, r = "#c8d8ff", "#8a9ce0", "#3a4ab8"
    for x, y, w in ((16, 58, 9), (75, 58, 9), (26, 46, 9), (65, 46, 9), (38, 28, 24)):
        p.rect(x, y, w, 92 - y, a); p.rect(x + w * 2 // 3, y, w - w * 2 // 3, 92 - y, b)
        if w < 12:
            p.poly([(x - 1, y), (x + w, y), (x + w // 2, y - 17)], r); p.line([(x + w // 2, y - 17), (x + w // 2, y - 20)], "#ffcf4a"); p.poly([(x, y - 1), (x + w // 2, y - 17), (x + 2, y - 1)], "#6a7ae0")
            for k in range(y + 5, 86, 9):
                p.rect(x + w // 2 - 1, k, 3, 4, "#ffe98a")
    p.rect(20, 72, 60, 22, a); p.shade([(56, 72), (80, 72), (80, 94), (56, 94)], b, 9); p.rect(20, 71, 60, 2, "#ffffff")
    p.poly([(35, 28), (64, 28), (50, 3)], r); p.poly([(37, 27), (50, 3), (44, 27)], "#6a7ae0"); p.rect(36, 27, 28, 2, "#ffffff")
    p.glow(50, 43, 17, "#fff2a0", .8); p.oval(50, 42, 10, 10, "#ffcf4a"); p.oval(50, 42, 8, 8, "#fffbe8"); p.rect(50, 35, 1, 8, INK); p.rect(49, 37, 1, 6, INK)
    for q in range(12):
        p.dot(round(50 + 7 * cos(q * pi / 6)), round(42 + 7 * sin(q * pi / 6)), "#a8701a")
    for x in (24, 32, 63, 71):
        p.rect(x, 78, 5, 9, "#ffe98a"); p.d.chord((x, 75, x + 4, 81), 180, 360, fill="#ffe98a"); p.rect(x + 2, 76, 1, 11, b)
    p.rect(43, 72, 14, 22, "#ffcf4a"); p.d.chord((43, 64, 56, 78), 180, 360, fill="#ffcf4a"); p.rect(45, 73, 10, 21, "#fff8d8"); p.d.chord((45, 66, 54, 78), 180, 360, fill="#fff8d8")
    # garden and flight of steps with a carpet
    p.sky(["#2a5a8a", "#1a3a70", "#12265a"], 92, H)
    for x, y, q in ((8, 94, 9), (22, 96, 6), (78, 96, 6), (93, 94, 9)):
        p.oval(x, y, q, q * .8, "#1f5a6a"); p.oval(x - 1, y - 2, q * .7, q * .5, "#3a8a8a")
    y, i = 92, 0
    while y < 150:
        h = 2 + i // 2; w = 9 + (y - 92) * .74
        p.rect(round(50 - w), y, round(w * 2), h, "#aebcf4"); p.rect(round(50 - w), y, round(w * 2), 1, "#f0f4ff"); p.rect(round(50 - w), y + h - 1, round(w * 2), 1, "#7484d0")
        p.rect(round(50 - w * .5), y, round(w), h, "#c83a78"); p.rect(round(50 - w * .5), y, round(w), 1, "#f07aa8"); p.rect(round(50 - w * .5), y, 1, h, "#ffcf4a"); p.rect(round(50 + w * .5) - 1, y, 1, h, "#ffcf4a")
        y += h; i += 1
    # coach made from a pumpkin
    o, ol = "#ff9a2e", "#ffd07a"
    p.glow(82, 104, 20, "#fff2a0", .7)
    p.oval(82, 104, 14, 11, "#c85a14"); p.oval(74, 104, 6, 10, o); p.oval(91, 104, 6, 10, o); p.oval(82, 104, 7, 11, o); p.d.arc((69, 95, 79, 113), 100, 250, fill=ol, width=1); p.rect(78, 98, 9, 14, "#8a3a12"); p.rect(79, 99, 7, 7, "#fff2b0"); p.rect(79, 107, 7, 4, "#e87a1e"); p.dot(85, 108, "#ffffff")
    curve(p, [(82, 93), (82, 89), (86, 86), (88, 89)], "#4aae54", 2); curve(p, [(82, 92), (75, 88), (71, 91), (74, 93)], "#6ad86a"); curve(p, [(68, 112), (76, 117), (90, 117), (98, 110)], "#ffcf4a", 2)
    for x, q in ((72, 7), (93, 7)):
        p.oval(x, 119, q, q, None, "#ffe98a", 2); p.line([(x - q, 119), (x + q, 119)], "#ffe98a"); p.line([(x, 119 - q), (x, 119 + q)], "#ffe98a"); p.oval(x, 119, 2, 2, "#ffcf4a")
    # lost slipper of glass
    p.glow(42, 126, 26, "#ffffff", .75); p.oval(42, 146, 27, 3, "#7a2a68")
    g, gl, gd = "#9ae4ff", "#e8fbff", "#4a9ae0"
    blob(p, [(14, 142), (22, 133), (34, 126), (44, 118), (54, 107), (62, 108), (66, 118), (63, 126), (54, 132), (44, 141), (30, 145), (18, 145)], g); p.poly([(58, 122), (66, 117), (66, 146), (62, 146), (60, 130)], g); p.line([(65, 118), (65, 145)], gd); p.line([(62, 128), (63, 145)], gl)
    blob(p, [(36, 127), (45, 120), (54, 109), (61, 110), (63, 117), (54, 124), (44, 131), (37, 131)], gd); blob(p, [(42, 127), (50, 119), (57, 113), (61, 116), (53, 123), (44, 129)], "#2a6ac0")
    curve(p, [(18, 141), (26, 134), (36, 131)], "#ffffff", 2); curve(p, [(20, 145), (34, 144), (46, 138), (58, 129)], gd); p.oval(33, 129, 4, 3, "#ffffff"); p.oval(33, 129, 2, 2, "#ff8ac8")
    sparkle(p, 54, 106, 5); sparkle(p, 20, 134, 4); sparkle(p, 66, 142, 3); sparkle(p, 42, 137, 2)
    # mouse helpers
    for x, y, c in ((84, 142, "#e8703a"), (95, 145, "#3fae7a")):
        curve(p, [(x + 3, y + 4), (x + 8, y + 3), (x + 9, y - 3)], "#e0a0a8"); p.oval(x, y + 2, 4, 5, c); p.oval(x - 1, y - 5, 4, 3, "#b89a8a"); p.oval(x - 3, y - 9, 2, 2, "#b89a8a"); p.oval(x + 3, y - 9, 2, 2, "#b89a8a"); p.dot(x - 3, y - 9, "#ffb0b8"); p.dot(x + 3, y - 9, "#ffb0b8"); p.dot(x - 3, y - 5, INK); p.dot(x, y - 5, INK); p.dot(x - 5, y - 4, "#ff6a8a")
    for i in range(60):  # stardust runs from the coach into the sky
        t = i / 60; p.dot(round(82 + 16 * sin(t * 7) + p.r.randrange(-2, 3)), round(90 - t * 84), p.r.choice(["#ffffff", "#fff2a0", "#a8e8ff"]))
    return p


def alice():
    p = Poster(144)
    p.sky(["#2a1a5a", "#5a2f8a", "#a84aa0", "#f09ab0"], 0, 84); p.stars(20, 40)
    # castle of the queen of hearts, chequered way
    for x, h, w in ((58, 20, 7), (66, 32, 8), (75, 24, 7)):
        p.rect(x, 80 - h, w, h, "#d8304e"); p.rect(x + w - 2, 80 - h, 2, h, "#8a1a3a"); p.poly([(x - 1, 80 - h), (x + w, 80 - h), (x + w // 2, 70 - h)], "#ffd0d8"); p.rect(x + 2, 86 - h, 3, 4, "#ffe98a")
    for dx in (-2, 2):
        p.oval(70 + dx, 34, 2, 2, "#ff4a6a")
    p.poly([(66, 35), (74, 35), (70, 41)], "#ff4a6a")
    p.sky(["#3aa88a", "#1f7a74", "#174a5a"], 78, H)
    for j in range(9):
        y0, y1 = 80 + j * j * .62 + j * 2, 80 + (j + 1) ** 2 * .62 + (j + 1) * 2
        for i in range(-4, 4):
            f = lambda k, y: 70 + k * (y - 74) * .24 - (y - 80) * .5 + 5 * sin(y / 9)
            p.poly([(f(i, y0), y0), (f(i + 1, y0), y0), (f(i + 1, y1), y1), (f(i, y1), y1)], "#c8a4e0" if (i + j) % 2 else "#4a2a6e")
    # tree with a grin in it
    tube(p, [(4, 104), (8, 80), (4, 56), (8, 30), (4, 0)], 8, 7, "#38205a"); tube(p, [(6, 46), (22, 40), (40, 40), (54, 34)], 4, 1.5, "#38205a"); tube(p, [(8, 22), (24, 14), (34, 4)], 3, 1.5, "#38205a"); curve(p, [(1, 100), (4, 78), (0, 54), (4, 28)], "#5a3a86", 2); p.d.arc((4, 60, 12, 72), 0, 360, fill="#1a0f38")
    for x, y, q in ((8, 4, 13), (28, 2, 12), (48, 4, 9)):
        leafy(p, x, y, q, "#2a7a8a", "#5ac8b8", "#1a4a6a")
    for i in range(5):  # striped tail only, the rest has vanished
        p.oval(20 + i * i * .5, 43 + i * 4, 3, 2.6, ["#ff7ad0", "#8a3ac8"][i % 2])
    p.d.chord((17, 14, 45, 38), 12, 168, fill="#ffffff"); p.d.chord((20, 10, 42, 31), 20, 160, fill="#7a2a7a"); curve(p, [(17, 27), (24, 35), (31, 37), (38, 35), (45, 27)], "#ff7ad0")
    for x in range(21, 43, 3):
        p.line([(x, 29), (x, 36)], "#a87ab0")
    for x in (24, 38):
        p.oval(x, 20, 4, 3, "#ffe14a"); p.rect(x, 18, 1, 5, INK)
    # caterpillar and smoke rings on a toadstool
    tube(p, [(86, 104), (85, 86)], 5, 4, "#fff0dc"); p.d.chord((66, 62, 104, 98), 180, 360, fill="#ff5a3a"); p.rect(66, 80, 34, 3, "#ffd0b0")
    for x, y, q in ((74, 73, 3), (84, 68, 3), (94, 75, 3), (82, 77, 1.6)):
        p.oval(x, y, q, q * .8, "#fff6e0")
    for x, y, q in ((95, 61, 4), (90, 61, 4), (85, 60, 4), (81, 55, 4)):
        p.oval(x, y, q, q, "#3a9ae0"); p.oval(x - 1, y - 1, q * .5, q * .5, "#8ad8ff")
    p.oval(81, 49, 4, 4, "#5ab8f0"); p.dot(79, 48, INK); p.dot(82, 48, INK); p.line([(80, 45), (78, 42)], "#3a9ae0"); p.line([(83, 45), (85, 42)], "#3a9ae0"); p.line([(78, 51), (74, 52), (74, 58)], "#ffcf4a")
    for x, y, q in ((70, 48, 3), (63, 20, 4), (74, 11, 6), (90, 18, 5)):
        p.oval(x, y, q, q * .7, None, "#e8d0ff")
    # white rabbit in a hurry with his watch
    w, ws = "#ffffff", "#c8c0dc"
    p.oval(42, 112, 18, 2, "#38205a")
    p.line([(39, 101), (31, 107), (26, 104)], w, 4); p.line([(46, 101), (52, 108), (60, 107)], w, 4); p.oval(36, 97, 3, 3, w); blob(p, [(37, 86), (46, 84), (51, 92), (48, 102), (38, 102)], w); p.poly([(37, 87), (49, 85), (51, 97), (37, 98)], "#d8303e"); p.poly([(42, 86), (47, 86), (46, 94)], "#fff2dc"); p.oval(47, 78, 6, 6, w); p.oval(52, 80, 3, 2, w)
    for pts in ([(44, 74), (36, 66), (32, 57), (38, 60), (46, 71)], [(47, 73), (44, 62), (45, 53), (50, 60), (51, 72)]):
        blob(p, pts, w); p.line([pts[0], pts[2]], "#ffb0c8")
    p.dot(48, 77, "#d81a4a"); p.dot(48, 76, "#d81a4a"); p.dot(55, 79, "#ff6a9a"); p.line([(50, 82), (53, 82)], ws); p.line([(46, 89), (56, 92), (61, 88)], "#d8303e", 3); p.oval(61, 87, 2, 2, w)
    curve(p, [(61, 88), (58, 94), (62, 97)], "#ffcf4a"); p.oval(64, 103, 7, 7, "#c8861e"); p.oval(64, 103, 6, 6, "#ffcf4a"); p.oval(64, 103, 4.4, 4.4, "#fffbe8"); p.line([(64, 103), (64, 100)], INK); p.line([(64, 103), (67, 104)], INK)
    # card guard paints white roses red
    p.oval(12, 112, 13, 12, "#1f6a4a"); p.oval(10, 109, 9, 7, "#2f8a5a")
    for x, y, c in ((5, 104, "#e8203e"), (13, 102, "#e8203e"), (20, 109, "#ffffff"), (9, 113, "#ffffff"), (17, 117, "#e8203e")):
        p.oval(x, y, 2.6, 2.6, c); p.dot(x, y, "#8a1a3a" if c != "#ffffff" else "#d8c0c8"); p.line([(x, y + 3), (x, y + 4)], c)
    # tea table
    p.poly([(0, 129), (100, 121), (100, 150), (0, 150)], "#fff6ec"); p.shade([(0, 137), (100, 130), (100, 150), (0, 150)], "#e0b8d0", 6)
    for x in range(0, 100, 10):
        p.d.chord((x, 138 - x * .08, x + 10, 148 - x * .08), 0, 180, fill="#ff9ab8")
    def cup(x, y, c, d, k=1):
        p.oval(x, y + 6 * k, 9 * k, 2 * k, "#ffffff"); p.oval(x, y + 6 * k, 9 * k, 2 * k, None, d); p.d.chord((x - 6 * k, y - 7 * k, x + 6 * k, y + 6 * k), 0, 180, fill=c); p.oval(x + 7 * k, y + 1 * k, 2 * k, 2 * k, None, c); p.oval(x, y - .5, 6 * k, 1.6 * k, "#8a4a24"); p.oval(x, y - .5, 6 * k, 1.6 * k, None, d); p.dot(x - 3, y + 2, "#ffffff")
    # hat with its ticket, pot, tower of cups
    p.oval(20, 135, 15, 3, "#1f6a4a"); p.poly([(11, 135), (8, 117), (31, 115), (29, 135)], "#2f9a5a"); p.oval(19.5, 116, 11.5, 3, "#5cc87a"); p.poly([(10, 134), (9, 128), (30, 127), (29, 134)], "#ffb02e"); p.poly([(23, 117), (31, 113), (34, 122), (27, 125)], "#fffbe8"); p.line([(27, 118), (30, 117)], INK); p.line([(28, 121), (31, 120)], INK); p.shade([(24, 118), (31, 116), (29, 135), (24, 135)], "#1f6a4a", 7)
    p.oval(54, 129, 10, 8, "#5a7ae0"); p.oval(51, 126, 4, 2, "#a8c0ff"); tube(p, [(63, 131), (69, 127), (71, 121)], 2, 1.2, "#5a7ae0"); p.d.arc((38, 122, 48, 135), 90, 270, fill="#5a7ae0", width=2); p.oval(54, 121, 5, 1.6, "#ffcf4a"); p.oval(54, 118, 2, 2, "#ffcf4a"); p.oval(54, 131, 3, 3, "#ffffff"); p.oval(54, 131, 1, 1, "#ff7aa8"); curve(p, [(72, 118), (70, 114), (73, 110)], "#ffffff")
    cup(85, 136, "#ff9a3a", "#c85a1e"); cup(84, 126, "#ff6aa8", "#a82a6a", .9); cup(86, 117, "#5ad0c0", "#1f8a8a", .8)
    cup(38, 141, "#b07af0", "#6a3ab0", .9); p.poly([(56, 140), (64, 139), (65, 149), (57, 149)], "#ffffff"); p.dot(58, 142, "#e8203e"); p.poly([(59, 144), (61, 143), (63, 144), (61, 147)], "#e8203e")
    return p


def peter_pan():
    p = Poster(145)
    p.sky(["#081040", "#14307a", "#2a62b0", "#7ab0e0"], 0, 100); p.stars(80, 76)
    moon(p, 62, 34, 28, "#fff8d8", "#f4e8bc"); p.glow(62, 34, 38, "#fff2c0", .35); moon(p, 62, 34, 28, "#fff8d8", "#f4e8bc")
    for x, y, r in ((12, 62, 14), (92, 66, 13), (34, 72, 10)):
        cloud(p, x, y, r, "#c0d4f4", "#7a9cd8")
    # four flying children in front of the moon, trail of gold
    for i in range(90):
        t = i / 90; p.dot(round(92 - t * 84 + p.r.randrange(-2, 3)), round(14 + 62 * t ** 1.7 + 5 * sin(t * 9) + p.r.randrange(-2, 3)), p.r.choice(["#fff2a0", "#ffcf4a", "#ffffff"]))
    c = {"k": "#141a44", "r": "#e8303e", "g": "#2f8a4a", "G": "#7a4a24", "b": "#4a2a18", "h": "#7a3a1e", "s": "#e0a078", "w": "#5a8ae0", "W": "#3a5ab0", "n": "#d8608a", "y": "#e08a2a", "d": "#8a5a30"}
    p.sprite(61, 10, ["....................r.", "..................rr..", "..............gggg....", "............gggggggg..", "..............hsss....", "..............hsss..ss", "...........ggggss.gg..", "........ggggggggggg...", "......ggggggggggg.....", "...GGGggggggg.gg......", ".GGGGGGGGgg....ss.....", "bbGG...GGG............", "b....GGGG.............", "....GGG...............", "...bb................."], c)
    p.sprite(37, 19, ["..............hhhh....", "............hhhhhhh...", "...........hhhhsss....", "..........hhhhhsss..ss", "..........hhwwwss.ww..", "........wwwwwwwwwww...", ".....wwwwwwwwwww......", "...wwwwwwwwwwww.......", ".wwwwwwwwwwww.ww......", "wwwwwwwwwww....ss.....", "Wwwwwwwww.............", "ss.WWWW...............", "s...ss................", "....s................."], c)
    p.sprite(65, 30, ["............kkkkk.....", "............kkkkk.....", "............rrrrr.....", "..........kkkkkkkkk...", "............hsss......", "............hsss...ss.", ".........nnnnss.nnn...", "......nnnnnnnnnnn.....", "....nnnnnnnnnn........", "..nnnnnnnn.nn.........", ".ss.ssnn....n.........", "ss.ss.......ss........", "...s.........k........", "............kkk.......", "............kkk.......", ".............k........", "............kk........"], c)
    p.sprite(44, 42, ["..........yyyy....", ".........yyyyyy...", "..........ysss....", "..........ysss..ss", ".......yyyyss.yy..", "....yyyyyyyyyy....", "..yyyyyyyyyy......", ".yyyyyyyy.yy......", "yyy.yyy....s......", "yy.yyy....d.d.....", "...yy.....ddd.....", ".........ddddd....", "..........ddd.....", ".........dd.dd...."], c)
    # fairy of light ahead
    p.glow(92, 13, 14, "#fff2a0", 1); p.oval(92, 13, 1.4, 1.4, "#ffffff"); p.line([(92, 14), (92, 18)], "#ffffff", 2); both(p, 92, [(91, 14), (86, 8), (87, 14)], "#c8f8ff"); sparkle(p, 92, 13, 5, "#ffffff")
    # clock tower over the roofs of the sleeping city
    c = "#1a2458"
    p.r.seed(3); skyline(p, 106, "#28407e", "#ffd86a", 6, 18, 10)
    p.rect(8, 58, 14, 50, c); p.rect(6, 56, 18, 3, c); p.poly([(7, 56), (22, 56), (15, 36)], c); p.line([(15, 36), (15, 31)], c); p.rect(9, 59, 1, 48, "#3a4c94"); p.rect(20, 59, 1, 48, "#10183e"); p.oval(15, 67, 6, 6, "#ffcf4a"); p.oval(15, 67, 5, 5, "#fff8dc"); p.line([(15, 67), (15, 63)], INK); p.line([(15, 67), (12, 69)], INK)
    for y in range(78, 104, 6):
        p.rect(13, y, 2, 3, "#ffd86a"); p.rect(16, y, 2, 3, "#3a4c94")
    # pirate ship on the bay of the island
    p.sky(["#3a9ac0", "#1f6a9a", "#12406e", "#0a2850"], 104, H); ripples(p, 106, 128, "#8ad8f0", 24)
    p.poly([(70, 106), (76, 96), (84, 92), (92, 98), (100, 94), (100, 108)], "#1f6a4a"); palm(p, 86, 98, 14, "#4a2e1e", "#2f9a5a", 2)
    p.poly([(33, 108), (62, 108), (66, 101), (70, 101), (66, 116), (38, 116)], "#6a2a1e"); p.line([(33, 108), (66, 108)], "#ffcf4a"); p.rect(62, 98, 9, 3, "#8a3a24"); p.dot(67, 104, "#ffe98a"); p.dot(64, 104, "#ffe98a"); p.line([(33, 108), (25, 103)], "#4a1e14", 2)
    for x, t, w in ((42, 86, 6), (54, 80, 8)):
        p.line([(x, 108), (x, t)], "#4a2e1e"); p.poly([(x - w, t + 3), (x + w, t + 3), (x + w - 2, t + 13), (x - w + 2, t + 13)], "#fff2dc"); p.poly([(x - w + 1, t + 15), (x + w - 1, t + 15), (x + w + 1, t + 24), (x - w - 1, t + 24)], "#f0d8b8"); p.line([(x, t + 3), (x, t + 24)], "#d0b090")
    p.poly([(54, 76), (62, 77), (59, 79), (62, 82), (54, 81)], INK); p.dot(57, 78, "#ffffff"); p.dot(57, 79, "#ffffff")
    # crocodile who has swallowed the alarm clock, silver hook
    g, gd = "#4aae4a", "#2a7a3e"
    blob(p, [(-6, 142), (10, 130), (34, 128), (50, 133), (62, 138), (60, 152), (-6, 156)], g); blob(p, [(48, 128), (56, 121), (64, 125), (78, 131), (92, 131), (95, 135), (86, 138), (68, 139), (54, 142)], g); blob(p, [(52, 142), (68, 141), (90, 143), (90, 147), (70, 150), (50, 152)], g)
    for i in range(6):
        p.poly([(4 + i * 8, 133 - i * .4), (9 + i * 8, 125), (12 + i * 8, 133)], gd)
    p.poly([(60, 139), (90, 138), (88, 143), (60, 143)], "#d84a5a")
    for x in range(62, 90, 5):
        p.poly([(x, 138), (x + 3, 138), (x + 1.5, 141)], "#ffffff"); p.poly([(x + 1, 144), (x + 4, 144), (x + 2.5, 141)], "#ffffff")
    p.oval(57, 123, 4, 4, g); p.oval(58, 123, 2.6, 2.8, "#fff2a0"); p.rect(59, 121, 1, 5, INK); p.dot(92, 131, gd); p.dot(89, 130, gd)
    p.oval(27, 142, 11, 10, "#8ad86a"); p.oval(27, 142, 9, 8, "#e0404e"); p.oval(27, 142, 7, 6.4, "#fffbe8"); p.line([(27, 142), (27, 138)], INK); p.line([(27, 142), (31, 143)], INK); p.oval(21, 133, 2, 1.6, "#ffcf4a"); p.oval(33, 133, 2, 1.6, "#ffcf4a")
    for x, y in ((14, 128), (40, 123), (11, 121), (44, 129)):
        p.line([(x, y), (x + 2, y - 2)], "#ffffff")
    p.rect(82, 115, 9, 6, "#c82a3e"); p.rect(81, 120, 11, 2, "#ffcf4a"); curve(p, [(87, 114), (87, 108), (91, 106), (95, 109), (93, 113)], "#f0f4fa", 2)
    return p


def lady_tramp():
    p = Poster(146)
    p.sky(["#141c5a", "#2c3a8a", "#5a5ab0"], 0, 60); p.stars(30, 30)
    # back yard: walls with windows, washing, moon
    p.rect(0, 14, 28, 90, "#6a3a4a"); p.rect(74, 6, 26, 98, "#5a3448"); p.rect(28, 40, 46, 64, "#8a4a48"); p.rect(26, 38, 50, 3, "#b06a5a")
    for y in range(18, 104, 4):
        for x in range((y // 4 % 2) * 4, 100, 8):
            if (x < 27 or x > 74 or (28 < x < 74 and y > 42)) and not (x > 74 and y < 10):
                p.rect(x, y, 5, 1, "#7a4654" if x < 27 or x > 74 else "#a05c56")
    moon(p, 50, 18, 11, "#fff2c0", "#e8d49a"); curve(p, [(27, 32), (50, 37), (75, 28)], "#c8c8e0")
    for x, y, c in ((32, 34, "#ffffff"), (41, 35, "#ff8a9a"), (60, 34, "#8ad0f0"), (68, 31, "#ffffff")):
        p.rect(x, y, 6, 8, c); p.rect(x + 5, y, 1, 8, "#a8a8c8")
    for x, y in ((8, 24), (82, 18), (8, 48), (84, 42)):
        p.rect(x, y, 11, 14, "#3a2030"); p.rect(x + 1, y + 1, 9, 12, "#ffd86a"); p.rect(x + 5, y + 1, 1, 12, "#6a3a2a"); p.rect(x + 1, y + 6, 9, 1, "#6a3a2a"); p.rect(x - 1, y + 14, 13, 2, "#a8604a"); p.oval(x + 3, y + 13, 2, 1.6, "#4aae54"); p.oval(x + 8, y + 13, 2, 1.6, "#4aae54"); p.dot(x + 3, y + 12, "#ff5a7a"); p.dot(x + 8, y + 12, "#ff5a7a")
    # kitchen door with cook and accordion player
    p.rect(37, 48, 28, 50, "#3a1a1e"); p.rect(39, 50, 24, 48, "#ffd88a"); p.glow(51, 68, 26, "#fff2c0", .7)
    for i in range(6):
        p.poly([(33 + i * 6, 45), (39 + i * 6, 45), (39 + i * 6, 52), (36 + i * 6, 55), (33 + i * 6, 52)], ["#3aae54", "#ffffff", "#e8303e"][i % 3])
    s = "#f0b890"
    p.poly([(40, 98), (40, 74), (49, 74), (50, 98)], "#ffffff"); p.oval(44, 68, 4, 5, s); p.oval(44, 61, 6, 4, "#ffffff"); p.rect(41, 62, 7, 4, "#ffffff"); p.line([(41, 71), (47, 71)], "#3a2020", 2); p.dot(43, 68, INK); p.dot(46, 68, INK)
    p.poly([(52, 98), (52, 78), (62, 78), (62, 98)], "#c8303e"); p.oval(57, 72, 4, 5, s); p.oval(57, 67, 4, 2, "#2a1a20"); p.line([(54, 74), (60, 74)], "#2a1a20", 2); p.dot(55, 71, INK); p.dot(58, 71, INK)
    for i in range(7):
        p.line([(50 + i * 2, 81 + abs(i - 3) * .7), (50 + i * 2, 91 - abs(i - 3) * .7)], ["#ffffff", "#3a7ad0"][i % 2], 2)
    # paving
    p.sky(["#6a5a8a", "#463c6c", "#2c2650"], 98, H)
    for y in range(102, 150, 7):
        for x in range((y // 7 % 2) * 6 - 4, 100, 13):
            p.d.rectangle((x, y, x + 11, y + 5), outline="#7a6a9c")
    # two dogs share one noodle
    # her: cocker spaniel, long curly ears
    a, al, ad = "#d8934a", "#f8dca8", "#8a4a28"
    curve(p, [(4, 132), (1, 124), (5, 120)], a, 4); blob(p, [(8, 146), (6, 130), (12, 114), (22, 108), (31, 114), (33, 128), (32, 146)], a, "#b8743a", 4); blob(p, [(25, 112), (33, 116), (34, 130), (29, 134), (25, 124)], al); p.rect(24, 134, 6, 14, a); p.rect(23, 146, 8, 3, al); p.oval(14, 142, 9, 6, a); p.rect(14, 146, 10, 3, al)
    p.oval(25, 95, 11, 10, a); blob(p, [(30, 92), (37, 96), (42, 99), (41, 103), (33, 105), (27, 102)], al); p.oval(42, 98, 2, 1.6, INK); p.oval(23, 86, 6, 3, "#f0b86a"); blob(p, [(17, 86), (23, 92), (24, 104), (20, 116), (12, 116), (9, 106), (11, 94)], ad)
    for q in range(4):
        curve(p, [(13 + q * 3, 95 + q * 2), (12 + q * 3, 104), (14 + q * 2, 113)], "#b8683a")
    p.oval(31, 92, 1.8, 2.6, "#ffffff"); p.oval(31.4, 92.4, 1.4, 1.8, "#3a1a10"); p.dot(31, 91, "#ffffff"); p.line([(28, 88), (33, 87)], ad); curve(p, [(18, 113), (24, 114), (30, 112)], "#3fa8e8", 3); p.oval(27, 116, 2, 2, "#ffcf4a")
    # him: shaggy mongrel, grey, one ear hangs
    b, bl, bd = "#9a9aa8", "#e0dcdc", "#5c5c70"
    tube(p, [(94, 132), (100, 122), (98, 112)], 3, 2, b); blob(p, [(68, 146), (67, 128), (70, 112), (80, 107), (91, 113), (97, 130), (96, 146)], b, bd, 4); blob(p, [(68, 114), (75, 111), (77, 124), (73, 134), (67, 128)], bl); p.rect(71, 132, 6, 16, b); p.rect(69, 146, 9, 3, bl); p.oval(89, 142, 9, 6, b); p.rect(80, 146, 12, 3, bl)
    p.oval(77, 93, 11, 11, b); blob(p, [(72, 92), (65, 95), (59, 98), (60, 103), (68, 106), (75, 104)], bl); p.oval(60, 98, 2, 1.6, INK)
    p.poly([(83, 88), (88, 76), (92, 82), (94, 91), (88, 95)], bd); p.poly([(72, 84), (69, 74), (78, 82)], bd)
    for x, y in ((66, 106), (70, 108), (75, 108), (81, 104), (87, 101), (74, 82), (79, 81), (84, 84)):
        p.poly([(x - 2, y - 2), (x + 3, y - 2), (x + (1 if y > 90 else -1), y + (4 if y > 90 else -4))], b)
    p.oval(70, 91, 1.8, 2.4, "#ffffff"); p.oval(69.6, 91.4, 1.4, 1.7, "#3a2a10"); p.dot(70, 90, "#ffffff"); p.line([(67, 86), (73, 87)], bd, 2)
    # table, plate, candle in a bottle
    p.d.chord((26, 118, 76, 132), 0, 360, fill="#ffffff"); p.poly([(26, 125), (76, 125), (80, 149), (22, 149)], "#ffffff")
    for j in range(5):
        for i in range(9):
            if (i + j) % 2:
                f = lambda i, j: (26 - j * .9 + i * (50 + j * 1.8) / 9, 127 + j * 4.6)
                p.poly([f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], "#e0303e")
    for j in range(3):
        for i in range(10):
            if (i + j) % 2 and 28 < 28 + i * 5 < 72:
                p.rect(28 + i * 5, 120 + j * 3, 5, 3, "#e0303e")
    p.oval(51, 122, 17, 5, "#c8c8e0"); p.oval(51, 121, 16, 4, "#ffffff"); p.oval(51, 117, 12, 5, "#ffd86a")
    for q in range(8):
        curve(p, [(40 + q * 3, 120 - q % 3), (45 + q * 2, 113 + q % 3), (52 + q, 119)], ["#ffeeb0", "#e0a83a"][q % 2])
    p.oval(51, 113, 7, 2.4, "#d8302e")
    for x, y in ((45, 113), (55, 111), (50, 109), (59, 115)):
        p.oval(x, y, 3, 2.8, "#8a4424"); p.dot(x - 1, y - 1, "#c87a4a")
    curve(p, [(41, 103), (47, 107), (54, 107), (61, 102)], "#fff0b0", 1); curve(p, [(41, 104), (47, 108), (54, 108), (61, 103)], "#e0a83a", 1)
    return p


def aristocats():
    p = Poster(147)
    p.sky(["#1a1456", "#4a2a8a", "#a84a98", "#ffa878"], 0, 92); p.stars(50, 50); moon(p, 24, 24, 15, "#fff2c8", "#e8d49a")
    # iron tower and domes far away
    t = "#4a2468"
    curve(p, [(78, 10), (77, 40), (72, 66), (62, 90)], t, 2); curve(p, [(79, 10), (80, 40), (85, 66), (95, 90)], t, 2); p.rect(73, 56, 11, 3, t); p.rect(76, 32, 6, 2, t); p.rect(66, 76, 26, 2, t); p.line([(78, 4), (78, 12)], t); p.d.arc((68, 78, 89, 100), 180, 360, fill=t, width=2); p.dot(78, 4, "#ffe98a")
    for y in range(36, 88, 5):
        w = 1.5 + (y - 30) * .05 + max(0, y - 56) * .24; p.line([(78.5 - w, y), (78.5 + w, y + 5)], t); p.line([(78.5 + w, y), (78.5 - w, y + 5)], t)
    p.oval(46, 80, 6, 7, t); p.rect(39, 80, 15, 12, t); p.line([(46, 74), (46, 69)], t); p.r.seed(5); skyline(p, 94, "#38205c", "#ffcf6a", 8, 15, 9)
    # roofs with chimney pots
    p.poly([(0, 96), (34, 84), (56, 96), (100, 88), (100, 150), (0, 150)], "#3a4a7a"); p.line([(0, 96), (34, 84), (56, 96), (100, 88)], "#8a9ad0", 2)
    for y in range(96, 150, 6):
        for x in range((y // 6 % 2) * 4 - 4, 100, 8):
            p.d.arc((x, y - 3, x + 8, y + 3), 0, 180, fill="#53659c")
    for x, y in ((2, 72), (88, 72)):
        p.rect(x, y + 4, 11, 22, "#a8584a"); p.rect(x + 8, y + 4, 3, 22, "#7a3a3e"); p.rect(x - 1, y + 2, 13, 3, "#c87a5a"); p.rect(x + 1, y - 4, 4, 6, "#e0905a"); p.rect(x + 7, y - 4, 4, 6, "#e0905a")
    # band on the ridge: bass, trumpet, squeezebox
    def cat(x, y, k, c, s, look=0, bow=None, tail=1):
        curve(p, [(x + tail * 4 * k, y - 2 * k), (x + tail * 10 * k, y - 2 * k), (x + tail * 11 * k, y - 9 * k), (x + tail * 8 * k, y - 11 * k)], c, max(2, round(2.2 * k)))
        blob(p, [(x, y - 15 * k), (x + 4 * k, y - 11 * k), (x + 6 * k, y - 3 * k), (x + 4 * k, y), (x - 4 * k, y), (x - 6 * k, y - 3 * k), (x - 4 * k, y - 11 * k)], c); p.oval(x, y - 6 * k, 2.4 * k, 5 * k, s)
        hy = y - 18 * k
        for q in (-1, 1):
            p.poly([(x + q * 6 * k, hy), (x + q * 6 * k, hy - 8.5 * k), (x + q * 1 * k, hy - 4 * k)], c); p.poly([(x + q * 5 * k, hy - 3 * k), (x + q * 5 * k, hy - 6.4 * k), (x + q * 2.6 * k, hy - 4 * k)], "#ff9ab0")
        p.oval(x, hy, 6.6 * k, 5.4 * k, c); p.oval(x, hy + 2.4 * k, 3.4 * k, 2.2 * k, s)
        for q in (-1, 1):
            p.oval(x + q * 2.8 * k, hy - .4 * k, 1.5 * k, 1.8 * k, "#d8ff9a"); p.rect(round(x + q * 2.8 * k + look), round(hy - 1.4 * k), 1, max(2, round(2.6 * k)), INK); p.line([(x + q * 4 * k, hy + 2 * k), (x + q * 9 * k, hy + 1.4 * k)], "#ffffff")
        p.dot(round(x), round(hy + 1.4 * k), "#ff6a8a")
        if bow:
            p.poly([(x, y - 12.5 * k), (x - 5 * k, y - 15 * k), (x - 5 * k, y - 10 * k)], bow); p.poly([(x, y - 12.5 * k), (x + 5 * k, y - 15 * k), (x + 5 * k, y - 10 * k)], bow); p.dot(round(x), round(y - 12.5 * k), "#ffffff")
    cat(33, 86, 1, "#e8823a", "#ffe0b0", 0, None, -1); p.oval(46, 84, 6, 7, "#8a3a1e"); p.oval(46, 74, 4, 5, "#8a3a1e"); p.oval(46, 84, 4, 5, "#b85a2a"); p.line([(46, 88), (46, 54)], "#3a1a14", 2); p.oval(46, 53, 2, 2, "#3a1a14"); p.line([(47, 87), (47, 58)], "#ffe8c0"); p.line([(38, 76), (45, 66)], "#e8823a", 3); p.line([(38, 80), (46, 80)], "#e8823a", 3)
    cat(70, 92, .95, "#5a6a9a", "#c8d0ec", 0, None, 1); p.line([(66, 75), (54, 68)], "#ffcf4a", 2); p.poly([(56, 67), (55, 71), (49, 69), (51, 62)], "#ffe98a"); p.line([(66, 84), (60, 73)], "#5a6a9a", 3); p.oval(64, 63, 4, 2, "#241a3a"); p.rect(66, 66, 9, 3, "#241a3a"); p.rect(68, 63, 6, 4, "#241a3a")
    for x, y, c in ((40, 44, "#ffe14a"), (56, 50, "#5cf0c8"), (54, 34, "#ff8ad0"), (64, 44, "#7ac8ff"), (62, 26, "#ffb04a")):
        p.oval(x, y, 2, 1.6, c); p.line([(x + 2, y), (x + 2, y - 8), (x + 5, y - 6)], c)
    # skylight: piano, white lady and her three kittens
    p.poly([(10, 104), (90, 104), (96, 150), (4, 150)], "#241038"); p.poly([(13, 107), (87, 107), (92, 150), (8, 150)], "#ff9a5a"); p.shade([(13, 107), (50, 107), (44, 150), (8, 150)], "#ff5a9a", 7); p.shade([(56, 107), (87, 107), (92, 150), (62, 150)], "#ffd84a", 8)
    cat(50, 135, 1.45, "#ffffff", "#e8e4f4", 0, "#c86ae0", 1); p.rect(45, 118, 11, 1, "#ffcf4a")
    p.rect(8, 134, 84, 16, "#2a1420"); p.rect(8, 133, 84, 2, "#8a4a4a"); p.rect(12, 139, 76, 7, "#ffffff")
    for i in range(1, 25):
        p.rect(12 + i * 3, 139, 1, 7, "#b8b0c8")
        if i % 7 not in (3, 0):
            p.rect(11 + i * 3, 139, 2, 4, INK)
    cat(23, 134, .85, "#ffe8b8", "#fffbf0", 0, "#ff5a8a", -1); cat(78, 134, .85, "#e89040", "#ffe0b0", 0, "#3a8ae0", 1); cat(65, 134, .62, "#6a6a80", "#c0c0d4", 0, "#e0303e", 1)
    for x, y in ((27, 142), (31, 141), (68, 142), (73, 141)):
        p.dot(x, y + 1, "#e87a9a"); p.dot(x - 1, y, "#e87a9a"); p.dot(x + 1, y, "#e87a9a")
    return p


def fox_face(p, x, y, k, c="#e8742a", d="#8a3418", l="#fff0d8", eye="#3a2010"):
    """Seen from the front; x, y is the middle of the head."""
    for q in (-1, 1):
        blob(p, [(x + q * 11 * k, y - 1 * k), (x + q * 11 * k, y - 15 * k), (x + q * 7 * k, y - 11 * k), (x + q * 2 * k, y - 7 * k)], c); p.poly([(x + q * 9.5 * k, y - 4 * k), (x + q * 10 * k, y - 12 * k), (x + q * 4.5 * k, y - 7 * k)], d)
    blob(p, [(x, y - 9 * k), (x + 9 * k, y - 6 * k), (x + 13 * k, y + 2 * k), (x + 6 * k, y + 8 * k), (x, y + 12 * k), (x - 6 * k, y + 8 * k), (x - 13 * k, y + 2 * k), (x - 9 * k, y - 6 * k)], c)
    for q in (-1, 1):
        blob(p, [(x + q * 1 * k, y + 2 * k), (x + q * 7 * k, y + 2 * k), (x + q * 12.5 * k, y + 2 * k), (x + q * 6 * k, y + 8 * k), (x, y + 11.6 * k)], l)
        p.oval(x + q * 5 * k, y - 1 * k, 2 * k, 2.4 * k, "#ffffff"); p.oval(x + q * 4.6 * k, y - .6 * k, 1.4 * k, 1.9 * k, eye); p.dot(round(x + q * 5 * k), round(y - 2 * k), "#ffffff")
    p.poly([(x - 2.4 * k, y - 8 * k), (x + 2.4 * k, y - 8 * k), (x + 1.4 * k, y + 7 * k), (x - 1.4 * k, y + 7 * k)], c); p.oval(x, y + 8.4 * k, 2 * k, 1.5 * k, INK)


def robin_hood():
    p = Poster(148)
    p.sky(["#5ab0d8", "#a8dcd8", "#fff0b8"], 0, 84); p.glow(72, 26, 30, "#fffbe0", .8); p.oval(72, 26, 9, 9, "#fffbe8")
    # castle of the false king behind the wood
    a, b = "#b8a8c0", "#8a7a9c"
    for x, y, w in ((56, 48, 9), (67, 36, 11), (80, 46, 8), (58, 58, 32)):
        p.rect(x, y, w, 84 - y, a); p.rect(x + w - w // 3, y, w // 3, 84 - y, b)
        for q in range(x - 1, x + w, 4):
            p.rect(q, y - 3, 2, 4, a)
    p.rect(71, 44, 3, 5, "#4a3a5a"); p.rect(71, 54, 3, 5, "#4a3a5a"); p.d.chord((66, 66, 78, 84), 180, 360, fill="#4a3a5a"); p.rect(66, 75, 13, 9, "#4a3a5a"); p.line([(72, 33), (72, 20)], "#5a4a3a"); p.poly([(73, 20), (87, 22), (83, 25), (87, 28), (73, 28)], "#d8303e"); p.oval(78, 24, 2, 2, "#ffcf4a"); p.poly([(76, 22), (76, 20), (78, 21), (80, 20), (80, 22)], "#ffcf4a")
    # Sherwood
    p.sky(["#5a9a4a", "#3a7a40", "#235a38"], 80, H)
    for x, y, q in ((50, 82, 9), (96, 80, 12), (62, 86, 8), (82, 87, 8)):
        leafy(p, x, y, q, "#3f8a44", "#7ac05a", "#2a6a3a")
    p.shade([(60, 96), (74, 96), (88, 150), (40, 150)], "#e8d088", 9)
    tube(p, [(2, 150), (6, 110), (2, 70), (6, 30), (0, -4)], 11, 10, "#5a3a28"); curve(p, [(6, 146), (11, 108), (7, 70), (11, 30)], "#8a5e3a", 2); curve(p, [(0, 120), (3, 80), (0, 50)], "#3a2418", 2)
    tube(p, [(6, 78), (24, 85), (44, 84), (58, 90)], 5, 2, "#5a3a28"); curve(p, [(10, 76), (26, 82), (44, 81), (56, 88)], "#8a5e3a", 2); p.oval(30, 81, 5, 2, "#5aa84a"); p.oval(16, 78, 4, 2, "#5aa84a")
    for x, y, q in ((6, 4, 18), (32, 0, 15), (55, 2, 10), (94, 2, 13)):
        leafy(p, x, y, q, "#3f8f44", "#8ad06a", "#25603a", 11)
    # the fox on the branch draws his bow
    f, d, g, gd = "#e8742a", "#8a3418", "#3a9a4a", "#1f6a38"
    tube(p, [(22, 66), (11, 70), (6, 60), (12, 50)], 4.5, 3, f); tube(p, [(9, 54), (13, 48)], 3, 1.6, "#fff0d8")
    p.line([(26, 64), (21, 79)], f, 5); p.line([(33, 64), (39, 80)], f, 5); p.poly([(17, 78), (24, 78), (24, 82), (15, 82)], d); p.poly([(36, 78), (43, 79), (45, 83), (36, 83)], d)
    p.poly([(23, 45), (37, 45), (40, 66), (31, 69), (19, 66)], g); p.shade([(30, 45), (37, 45), (40, 66), (31, 69)], gd, 8); p.line([(21, 59), (38, 59)], "#6a3a1e", 2); p.rect(29, 58, 3, 3, "#ffcf4a"); p.poly([(24, 45), (36, 45), (30, 52)], "#ffd86a")
    p.line([(18, 60), (25, 44)], "#6a3a1e", 5); 
    for q in (0, 3):
        p.line([(22 + q, 45), (20 + q, 38)], "#fff2dc"); p.rect(18 + q, 35, 3, 3, "#e8303e")
    fox_face(p, 32, 36, .82)
    p.poly([(20, 30), (24, 22), (36, 17), (43, 24), (48, 29), (32, 28)], g); p.poly([(19, 30), (32, 27), (49, 29), (32, 31)], gd); both(p, 32, [(23, 31), (21, 22), (27, 28)], f); both(p, 32, [(23, 29), (22, 25), (25, 28)], d); curve(p, [(29, 25), (22, 16), (12, 15)], "#e8303e", 2); p.line([(21, 16), (14, 15)], "#ff8a7a")
    p.d.arc((36, 30, 66, 74), -76, 76, fill="#6a3a1e", width=2); p.line([(55, 31), (40, 51)], "#fff2dc"); p.line([(40, 51), (55, 73)], "#fff2dc"); p.line([(38, 51), (76, 53)], "#e8d8b0"); p.poly([(74, 50), (81, 53), (74, 56)], "#c4ccd8"); p.line([(36, 48), (64, 52)], g, 4); p.oval(65, 52, 2, 2, f); p.line([(25, 48), (32, 54), (40, 51)], g, 4); p.oval(41, 51, 2, 2, f)
    # big bear with a staff
    n, nd, nl = "#8a5a34", "#5e3a22", "#d8a870"
    p.oval(80, 145, 19, 3, "#1c4a30"); p.rect(68, 134, 9, 12, n); p.rect(83, 134, 9, 12, n); p.oval(71, 146, 6, 2, nd); p.oval(87, 146, 6, 2, nd)
    blob(p, [(68, 110), (80, 105), (92, 110), (97, 124), (92, 138), (68, 138), (63, 124)], "#4a8a8a", "#2a5e6a", 5); p.line([(63, 128), (97, 128)], "#5a3420", 3); p.rect(78, 126, 5, 5, "#ffcf4a"); tube(p, [(68, 113), (59, 120), (58, 112)], 4, 3, "#4a8a8a"); p.oval(58, 109, 3.4, 3.4, n); p.line([(57, 84), (57, 148)], "#c8965a", 2); p.oval(58, 109, 3, 2, n); tube(p, [(92, 113), (99, 122), (92, 128)], 4, 3, "#4a8a8a"); p.oval(91, 128, 3, 3, n)
    p.oval(80, 98, 11, 9.6, n); p.oval(71, 91, 3.4, 3.4, n); p.oval(89, 91, 3.4, 3.4, n); p.oval(71, 91, 1.8, 1.8, nl); p.oval(89, 91, 1.8, 1.8, nl); p.oval(80, 102, 6, 4.4, nl); p.oval(80, 99, 2.4, 1.7, INK); curve(p, [(76, 104), (80, 106), (84, 104)], nd); p.oval(75, 96, 1.4, 2, INK); p.oval(85, 96, 1.4, 2, INK); p.dot(75, 95, "#ffffff"); p.dot(85, 95, "#ffffff"); p.poly([(68, 90), (82, 82), (92, 88), (88, 92), (76, 92)], "#d8803a"); p.line([(83, 85), (90, 77)], "#fff2dc", 2)
    # target with an arrow split by another; bags of gold
    p.line([(18, 122), (12, 148)], "#6a3a1e", 2); p.line([(34, 122), (40, 148)], "#6a3a1e", 2)
    for q, c in ((16, "#e8d0a0"), (14, "#ffffff"), (11, "#3a7ad0"), (7.6, "#e8303e"), (4, "#ffe14a")):
        p.oval(26, 118, q, q, c)
    p.line([(26, 118), (44, 109)], "#8a5a34", 2); p.poly([(40, 109), (47, 104), (49, 108), (43, 112)], "#e8303e"); p.line([(28, 117), (40, 113)], "#fff2dc"); p.line([(28, 118), (41, 115)], "#fff2dc"); p.oval(26, 118, 1, 1, INK)
    for x, y, k in ((46, 143, 1), (57, 146, .8)):
        p.oval(x, y, 7 * k, 6 * k, "#c89a5a"); p.poly([(x - 2, y - 5 * k), (x + 2, y - 5 * k), (x + 4, y - 10 * k), (x - 4, y - 10 * k)], "#c89a5a"); p.rect(round(x) - 3, round(y - 6 * k), 7, 2, "#d8303e"); p.oval(x, y + 1, 2.4 * k, 2.4 * k, "#ffcf4a")
    for x, y in ((38, 147), (51, 148), (44, 134), (49, 135), (33, 145)):
        p.oval(x, y, 2, 1.4, "#ffcf4a"); p.dot(x - 1, y, "#fff6b0")
    return p


def fox_hound():
    p = Poster(149)
    p.sky(["#7ac0e8", "#c8e4e0", "#ffe8b8"], 0, 70); cloud(p, 70, 14, 10, "#ffffff", "#d8e8f4"); cloud(p, 48, 26, 7, "#ffffff", "#d8e8f4")
    p.poly([(0, 70), (0, 44), (18, 26), (36, 44), (52, 34), (74, 52), (100, 40), (100, 74)], "#8aa8b8"); p.poly([(18, 26), (27, 35), (18, 36), (12, 33)], "#ffffff")
    # waterfall, hills in autumn colours, farm
    p.poly([(0, 78), (20, 58), (48, 62), (66, 56), (100, 62), (100, 100), (0, 100)], "#c8903a"); p.r.seed(9)
    for i in range(28):
        x = p.r.randrange(-2, 104); y = 60 + p.r.randrange(22); q = 4 + p.r.randrange(4); c = p.r.choice([("#e8702a", "#ffa85a", "#a8401e"), ("#e8a82e", "#ffd86a", "#b8741e"), ("#c8402e", "#f0786a", "#8a2424"), ("#6a9a44", "#9ac86a", "#44703a")])
        leafy(p, x, y, q, *c, 6)
    p.poly([(40, 58), (54, 58), (56, 92), (38, 92)], "#6a5a6a"); p.poly([(43, 58), (51, 58), (53, 90), (41, 90)], "#c8ecfa")
    for x in (44, 47, 50):
        p.line([(x, 60 + x % 3), (x, 88)], "#ffffff")
    p.sky(["#8ab84a", "#5a9a44", "#3a7a3e", "#255a34"], 88, H)
    p.poly([(40, 90), (54, 90), (66, 100), (100, 108), (100, 120), (52, 108), (34, 98)], "#5ab8dc"); p.oval(47, 90, 9, 3, "#ffffff"); p.line([(56, 97), (74, 105)], "#ffffff"); p.line([(80, 109), (94, 113)], "#ffffff")
    p.rect(74, 78, 17, 14, "#c8303e"); p.poly([(72, 79), (76, 71), (82, 67), (89, 71), (93, 79)], "#8a1f2e"); p.rect(80, 83, 6, 9, "#ffffff"); p.line([(80, 83), (85, 91)], "#c8303e"); p.line([(85, 83), (80, 91)], "#c8303e"); p.rect(94, 70, 5, 22, "#b8b8c8"); p.d.chord((94, 66, 98, 74), 180, 360, fill="#8a8a9c")
    for x in range(60, 100, 6):
        p.rect(x, 91, 1, 6, "#fff2dc")
    p.line([(58, 93), (100, 93)], "#fff2dc")
    # maple with an owl on the branch
    tube(p, [(4, 150), (8, 110), (3, 60), (6, 0)], 8, 6, "#6a4430"); curve(p, [(8, 144), (12, 108), (7, 60), (9, 10)], "#9a6a44", 2); tube(p, [(6, 46), (22, 42), (40, 45)], 3, 1.4, "#6a4430")
    for x, y, q in ((6, 6, 17), (30, 2, 13), (92, 0, 12), (2, 30, 9)):
        leafy(p, x, y, q, "#e8702a", "#ffb85a", "#b8441e", 10)
    p.oval(25, 33, 7, 8, "#a87a50"); p.oval(25, 35, 4.6, 5, "#f0d8b0"); p.oval(25, 25, 6.6, 5.4, "#a87a50"); p.oval(22, 25, 2.8, 2.8, "#fff6e0"); p.oval(28, 25, 2.8, 2.8, "#fff6e0"); p.dot(22, 25, INK); p.dot(28, 25, INK); p.dot(22, 24, INK); p.dot(28, 24, INK); p.poly([(24, 27), (26, 27), (25, 30)], "#ffb02e"); p.poly([(19, 21), (20, 17), (23, 20)], "#7a5234"); p.poly([(31, 21), (30, 17), (27, 20)], "#7a5234"); p.line([(23, 41), (27, 41)], "#ffb02e"); p.dot(24, 34, "#a87a50"); p.dot(26, 36, "#a87a50"); p.oval(18, 34, 2, 5, "#7a5234"); p.oval(32, 34, 2, 5, "#7a5234")
    # fallen trunk for a seat
    tufts(p, 108, 124, ["#8ac85a", "#3a7a3e"], 40, 16)
    f, d, l = "#e8742a", "#5a2a1a", "#fff0d8"
    tube(p, [(24, 128), (10, 130), (6, 118), (13, 107)], 6, 4.6, f); tube(p, [(9, 114), (14, 104)], 4.6, 1.4, l)
    # fox cub
    blob(p, [(26, 106), (37, 104), (46, 110), (49, 124), (46, 134), (24, 134), (21, 122)], f, "#c0541a", 4); blob(p, [(32, 108), (42, 108), (43, 120), (37, 130), (31, 120)], l); p.rect(29, 120, 5, 13, f); p.rect(40, 120, 5, 13, f); p.rect(28, 129, 6, 5, d); p.rect(40, 129, 6, 5, d)
    fox_face(p, 37, 95, 1.18)
    p.poly([(35, 85), (36, 80), (38, 84), (41, 81), (40, 86)], f)
    # hound pup: long ears, brown patch, red collar
    h, hl, hd = "#c8925a", "#f8e4c0", "#6a4430"
    curve(p, [(88, 128), (97, 122), (96, 112)], h, 4); blob(p, [(60, 108), (71, 104), (82, 107), (88, 122), (86, 134), (62, 134), (57, 122)], h, "#a06a3a", 4); blob(p, [(65, 108), (77, 108), (78, 122), (71, 130), (64, 120)], hl); p.rect(62, 119, 6, 15, h); p.rect(75, 119, 6, 15, h); p.rect(61, 130, 7, 4, hl); p.rect(75, 130, 7, 4, hl)
    p.oval(71, 93, 13, 12, h); p.poly([(68, 82), (74, 82), (73, 94), (69, 94)], hl); blob(p, [(61, 96), (71, 91), (81, 96), (80, 104), (71, 107), (62, 104)], hl)
    for q in (-1, 1):
        blob(p, [(71 + q * 8, 82), (71 + q * 16, 86), (71 + q * 19, 98), (71 + q * 17, 110), (71 + q * 12, 108), (71 + q * 12, 95)], hd); curve(p, [(71 + q * 13, 88), (71 + q * 16, 98), (71 + q * 15, 106)], "#8a5e44")
        p.oval(71 + q * 5, 91, 2.6, 3.2, "#ffffff"); p.oval(71 + q * 4.6, 91.6, 1.8, 2.4, "#3a2010"); p.dot(round(71 + q * 5), 90, "#ffffff"); p.line([(71 + q * 3, 86), (71 + q * 7, 85)], hd)
    p.oval(71, 97, 3, 2.2, INK); p.dot(70, 96, "#8a8a9c"); p.line([(71, 99), (71, 101)], hd); curve(p, [(66, 101), (71, 103), (76, 101)], hd); p.poly([(70, 103), (74, 103), (73, 107), (71, 107)], "#ff7a8a"); curve(p, [(62, 107), (71, 110), (80, 107)], "#d8202e", 3); p.oval(71, 112, 2, 2, "#ffcf4a")
    p.poly([(10, 134), (94, 131), (98, 137), (96, 146), (12, 149), (6, 142)], "#7a5038"); p.line([(12, 134), (94, 131)], "#b07a50", 2); p.oval(95, 138, 5, 7, "#d8a870"); p.oval(95, 138, 3, 4.6, None, "#a87848"); p.dot(95, 138, "#a87848"); p.line([(20, 140), (46, 139)], "#5a3826"); p.line([(54, 143), (84, 141)], "#5a3826"); p.oval(34, 146, 9, 2, "#5aa84a"); p.oval(74, 134, 0, 0, "#5aa84a")
    for i in range(5):  # caterpillar everybody chases
        p.oval(48 + i * 2.6, 132 - (i % 2), 1.6, 1.6, ["#8ae04a", "#5ab83a"][i % 2])
    p.dot(60, 129, INK); p.line([(60, 128), (61, 126)], "#3a7a2a")
    both(p, 57, [(57, 74), (51, 69), (51, 76), (55, 78)], "#ffffff"); p.line([(57, 73), (57, 78)], INK)
    for x, y, c in ((18, 144, "#ff7ab0"), (88, 146, "#ffffff"), (64, 147, "#ffe14a"), (6, 138, "#ffffff"), (94, 126, "#ff7ab0")):
        bloom(p, x, y, c, "#ffb02e")
    for _ in range(16):
        x, y = p.r.randrange(W), p.r.randrange(10, 146); p.line([(x, y), (x + 1, y + 1)], p.r.choice(["#ff9a3a", "#e8502a", "#ffd04a"]))
    return p


def last_unicorn():
    p = Poster(150)
    p.sky(["#1a0f3a", "#4a1a4e", "#a82a3a", "#f0702a"], 0, 86); p.stars(34, 34)
    # the red bull, made of fire, fills the sky
    p.glow(58, 40, 48, "#ff4a1e", .75); p.glow(58, 42, 34, "#ffb02e", .4); p.r.seed(7)
    for i in range(34):
        a = pi + i * pi / 33; x, y = 58 + 33 * cos(a), 46 + 26 * sin(a); h = 8 + p.r.randrange(14)
        p.poly([(x - 4, y + 3), (x + 4, y + 3), (x + 6 * cos(a) + 2, y - h)], p.r.choice(["#ff5a1e", "#ff8a2e", "#e8302a"]))
    blob(p, [(28, 52), (34, 32), (48, 22), (70, 22), (84, 34), (90, 54), (82, 76), (36, 76)], "#c81e2a", "#8a1026", 5)
    blob(p, [(44, 40), (58, 35), (72, 40), (74, 54), (67, 70), (58, 76), (49, 70), (42, 54)], "#ff4a2a"); blob(p, [(48, 42), (58, 38), (68, 42), (68, 52), (58, 58), (48, 52)], "#ff7a3a"); blob(p, [(50, 66), (58, 62), (66, 66), (65, 75), (58, 78), (51, 75)], "#a81a2a")
    for q in (-1, 1):
        x = lambda v: 58 + q * v
        tube(p, [(x(12), 38), (x(26), 34), (x(35), 22), (x(32), 8)], 4, .6, "#ffe0a0"); curve(p, [(x(14), 40), (x(27), 37), (x(36), 25)], "#c8783a"); p.poly([(x(14), 44), (x(26), 44), (x(20), 50), (x(14), 49)], "#a81a2a")
        p.poly([(x(4), 50), (x(12), 45), (x(12), 51), (x(6), 53)], "#fff6c0"); p.oval(x(4), 71, 1.8, 1.6, "#ffe98a"); tube(p, [(x(5), 73), (x(10), 78), (x(17), 77)], .8, 1.6, "#ff9a4a")
    for x, y in ((52, 32), (58, 28), (64, 32)):
        p.poly([(x - 4, 42), (x + 4, 42), (x, y - 4)], "#ffb02e")
    # crooked castle on the cliff
    k, kl = "#241038", "#4a2a5e"
    p.poly([(-2, 104), (-2, 60), (8, 56), (22, 58), (26, 70), (24, 80), (32, 94), (30, 104)], k); p.poly([(2, 60), (2, 28), (9, 28), (8, 60)], k); p.poly([(0, 29), (11, 29), (7, 12)], k); p.poly([(11, 60), (13, 38), (20, 38), (19, 60)], k); p.poly([(11, 39), (22, 39), (18, 25)], k); p.poly([(8, 46), (13, 48), (13, 52), (8, 50)], k); p.line([(2, 30), (2, 60)], kl); p.line([(13, 40), (12, 58)], kl); p.line([(22, 60), (26, 72), (24, 80), (31, 94)], kl)
    for x, y in ((5, 36), (5, 46), (16, 44), (16, 52), (8, 66)):
        p.rect(x, y, 2, 3, "#ffd86a")
    # surf full of unicorns
    p.sky(["#ff9a5a", "#4a8ab0", "#1f5a8a", "#123a6a"], 84, 128); ripples(p, 86, 120, "#a8e0f0", 40)
    p.poly([(28, 96), (46, 90), (66, 94), (82, 88), (100, 92), (100, 112), (28, 112)], "#3a9ac0")
    def surf(x, y, k, s=1):
        w = "#8accec"
        q = lambda v, h: (x + s * v * k, y + h * k)
        blob(p, [q(-12, 6), q(-6, -4), q(1, -10), q(5, -9), q(6, 0), q(10, 8)], w); blob(p, [q(1, -11), q(6, -14), q(12, -8), q(14, -5), q(11, -3), q(4, -6)], w); p.line([q(7, -13), q(13, -22)], "#ffe98a"); p.line([q(3, -12), q(2, -16)], w); p.dot(*map(round, q(7, -9)), "#1f5a8a"); curve(p, [q(1, -10), q(-6, -6), q(-10, 2)], "#e8faff", 2); p.line([q(6, 0), q(12, -1), q(14, 4)], w, 2)
    surf(38, 99, .9); surf(90, 101, 1.1)
    for x in range(26, 104, 5):
        p.oval(x, 108 + (x * 7) % 4, 5, 3, "#c0e8f8"); p.oval(x + 2, 112 + (x * 3) % 3, 5, 2, "#6ab8dc")
    p.sky(["#e8c8a8", "#c8a08a", "#8a6a7a"], 114, H); p.poly([(0, 104), (30, 103), (40, 112), (60, 115), (100, 113), (100, 120), (0, 120)], "#e8c8a8"); curve(p, [(30, 116), (56, 120), (78, 117), (100, 120)], "#ffffff", 2)
    # the last one on the shore
    w, ws, m = "#ffffff", "#c0c4e8", "#d8c8f8"
    p.oval(42, 146, 27, 2.4, "#6a5068")
    for pts, c in (([(25, 118), (21, 130), (25, 137), (22, 145)], ws), ([(54, 118), (56, 131), (52, 138), (52, 145)], ws), ([(30, 119), (32, 130), (30, 137), (31, 146)], w), ([(59, 117), (66, 126), (74, 126), (73, 134)], w)):
        tube(p, pts, 4, 1.4, c); x, y = pts[-1]; p.rect(round(x) - 1, round(y) - 1, 4, 3, "#b8a040")
    blob(p, [(22, 108), (30, 103), (44, 106), (56, 100), (64, 106), (63, 116), (54, 122), (40, 121), (27, 122), (20, 116)], w); p.shade(smooth([(22, 116), (40, 118), (62, 114), (54, 122), (40, 121), (27, 122)]), ws, 9)
    blob(p, [(52, 108), (56, 96), (60, 85), (68, 80), (73, 86), (70, 96), (66, 112)], w); blob(p, [(62, 82), (69, 78), (75, 82), (83, 92), (83, 96), (78, 97), (71, 92), (65, 90)], w); p.poly([(65, 80), (65, 73), (69, 78)], w)
    p.oval(72, 85, 1.4, 1.8, "#3a2a8a"); p.dot(72, 84, "#ffffff"); p.dot(81, 93, "#8a7ab0"); p.line([(78, 96), (81, 95)], "#a89ac8")
    p.poly([(69, 80), (73, 81), (87, 58)], "#ffe98a"); p.line([(73, 80), (87, 58)], "#c8983a"); p.dot(74, 75, "#c8983a"); p.dot(77, 71, "#c8983a"); p.dot(80, 67, "#c8983a"); p.glow(86, 60, 8, "#ffffff", .7); sparkle(p, 87, 58, 4)
    for i, pts in enumerate(([(66, 78), (58, 82), (54, 92), (46, 98)], [(63, 82), (57, 92), (50, 104), (42, 106)], [(62, 86), (58, 98), (52, 110), (46, 114)])):
        tube(p, pts, 2.8, .8, m); curve(p, pts, "#a898e0")
    curve(p, [(69, 79), (72, 82), (71, 88)], m, 2)
    for pts in ([(22, 108), (12, 108), (10, 122), (4, 132)], [(22, 110), (15, 116), (15, 128), (10, 140)]):
        tube(p, pts, 2, 1.6, m); curve(p, pts, "#a898e0")
    # butterfly
    both(p, 90, [(90, 128), (83, 121), (81, 127), (86, 130), (84, 135), (89, 132)], "#5ac8f0"); p.line([(90, 126), (90, 133)], INK); p.dot(84, 125, "#ffe14a"); p.dot(96, 125, "#ffe14a"); p.dot(89, 124, INK); p.dot(91, 124, INK)
    for x, y in ((8, 146), (86, 145), (70, 148)):
        p.oval(x, y, 3, 2, "#ffe0d0"); p.line([(x, y - 2), (x, y + 1)], "#c8807a")
    return p


def totoro():
    p = Poster(151)
    p.sky(["#0a1a3a", "#143a5a", "#2a6a74", "#6aa88a"], 0, 100); moon(p, 78, 16, 9, "#f4f8d8", "#d0dcae"); p.stars(24, 30)
    # giant tree over the hill
    p.oval(40, 104, 60, 22, "#1f4a3a"); tube(p, [(36, 100), (40, 74), (38, 50)], 9, 6, "#3a2a2a"); tube(p, [(39, 68), (24, 54), (16, 44)], 4, 2, "#3a2a2a"); tube(p, [(40, 66), (56, 52), (64, 42)], 4, 2, "#3a2a2a"); curve(p, [(33, 98), (37, 74), (36, 56)], "#6a4e40", 2); p.line([(28, 84), (48, 82)], "#e8d8b0", 2)
    for x in (32, 38, 44):
        p.poly([(x, 84), (x + 3, 84), (x + 1, 87), (x + 3, 90), (x, 90)], "#ffffff")
    for x, y, q in ((10, 42, 15), (66, 40, 16), (24, 26, 18), (54, 24, 18), (38, 36, 18), (39, 14, 14)):
        leafy(p, x, y, q, "#246f4c", "#5cc07a", "#12443c", 10); leafy(p, x - q * .3, y - q * .3, q * .55, "#2f8a58", "#8ae09a", "#1f6044", 7)
    # bus in the shape of a cat runs over the hill, windows lit
    o, od = "#d8903a", "#8a4e20"
    p.shade([(18, 92), (-2, 74), (-2, 112)], "#fff2a0", 6)
    blob(p, [(16, 88), (24, 77), (44, 74), (62, 77), (70, 87), (66, 98), (40, 101), (20, 98)], o)
    for x in (32, 41, 50, 59):
        p.rect(x, 80, 7, 8, "#fff2a0"); p.rect(x, 80, 7, 1, "#fffbe0"); p.line([(x - 1, 91), (x - 1, 98)], od, 2)
    for i in range(6):
        x = 24 + i * 8; p.line([(x, 97), (x - 4 + (i % 2) * 6, 103), (x - 7 + (i % 2) * 6, 106)], o, 3)
    p.oval(18, 88, 10, 9, o); p.poly([(10, 82), (9, 72), (17, 79)], o); p.poly([(19, 79), (27, 72), (27, 82)], o); p.dot(11, 77, "#ff9a8a"); p.dot(25, 77, "#ff9a8a")
    for x in (13, 23):
        p.glow(x, 86, 7, "#fff6b0", .8); p.oval(x, 86, 3, 3, "#ffffc8"); p.dot(x, 86, od)
    p.oval(18, 90, 1.6, 1, od); p.d.arc((9, 85, 27, 96), 20, 160, fill="#ffffff", width=2)
    for x in (12, 24):
        p.oval(x, 72, 1.4, 1.4, "#ff6a4a")
    # wet road with the stop
    p.sky(["#2a5a4a", "#1f4640", "#16303a"], 104, H); p.poly([(0, 126), (100, 118), (100, 150), (0, 150)], "#6a5a5a"); p.shade([(0, 134), (100, 128), (100, 150), (0, 150)], "#46405a", 8); p.poly([(0, 126), (100, 118), (100, 120), (0, 128)], "#8a7a6a")
    for x, y, q in ((20, 142, 12), (52, 146, 10)):
        p.oval(x, y, q, 2.4, "#8ab8c8"); p.oval(x + 1, y, q * .6, 1, "#d0ecf0")
    # forest keeper, seen from behind under a leaf
    g, gd, gl = "#6e7884", "#4a5464", "#98a4ac"
    p.oval(76, 146, 25, 3, "#2a2a40"); blob(p, [(76, 80), (87, 86), (92, 100), (99, 120), (97, 140), (86, 147), (66, 147), (55, 140), (53, 120), (60, 100), (65, 86)], g)
    for q in (-1, 1):
        blob(p, [(76 + q * 7, 86), (76 + q * 8, 70), (76 + q * 11, 64), (76 + q * 14, 71), (76 + q * 12, 88)], g); p.line([(76 + q * 11, 68), (76 + q * 11, 80)], gd)
        tube(p, [(76 + q * 15, 102), (76 + q * 22, 118), (76 + q * 19, 130)], 4, 4, gd)
    blob(p, [(76, 126), (86, 132), (86, 144), (76, 149), (66, 144), (66, 132)], gl, g, 5)
    for i in range(46):
        x, y = 60 + p.r.randrange(33), 92 + p.r.randrange(36); p.line([(x, y), (x, y + 2)], p.r.choice([gd, gl]))
    for q in (-1, 1):
        for h in (0, 4, 8):
            p.line([(76 + q * 13, 92 + h * .5), (76 + q * 21, 88 + h)], "#c0c8d0")
    curve(p, [(76, 81), (77, 77), (74, 72)], "#2f7a3a", 2); blob(p, [(67, 82), (71, 77), (78, 76), (85, 80), (88, 84), (80, 84), (74, 85)], "#6ad84a"); p.line([(70, 81), (85, 82)], "#2f8a3a"); p.line([(77, 77), (75, 84)], "#2f8a3a")
    # two sisters with an umbrella
    p.line([(39, 104), (39, 130)], "#8a5a34"); s = "#f0c09a"
    p.rect(33, 136, 3, 8, s); p.rect(39, 136, 3, 8, s); p.rect(32, 142, 4, 4, "#e8c83a"); p.rect(39, 142, 4, 4, "#e8c83a"); p.poly([(32, 122), (43, 122), (46, 137), (29, 137)], "#f0a03a"); p.rect(31, 122, 13, 4, "#fff2dc"); p.oval(37, 117, 5, 5.4, "#4a2e24"); p.line([(42, 123), (39, 129)], s, 2)
    p.poly([(20, 111), (28, 102), (39, 99), (50, 102), (58, 111), (51, 109), (45, 112), (39, 109), (33, 112), (27, 109)], "#e0303e"); p.line([(39, 99), (33, 110)], "#a81a30"); p.line([(39, 99), (45, 110)], "#a81a30"); p.line([(39, 99), (39, 96)], "#8a5a34"); p.line([(28, 103), (36, 100)], "#ff8a8a")
    p.rect(22, 140, 2, 5, s); p.rect(26, 140, 2, 5, s); p.poly([(20, 130), (29, 130), (31, 141), (18, 141)], "#f07aa0"); p.oval(24.5, 126, 4, 4.4, "#8a4a2a"); p.line([(20, 124), (17, 121)], "#8a4a2a", 2); p.line([(29, 124), (32, 121)], "#8a4a2a", 2); p.rect(21, 144, 3, 3, "#e8c83a"); p.rect(26, 144, 3, 3, "#e8c83a"); p.line([(29, 132), (33, 129)], s, 2)
    # sign of the bus stop, acorns, soot balls
    p.rect(8, 112, 2, 32, "#c4c8d0"); p.oval(9, 110, 7, 7, "#ffffff"); p.oval(9, 110, 5, 5, "#3a7ad0"); p.rect(6, 107, 7, 5, "#ffffff"); p.rect(7, 108, 2, 2, "#3a7ad0"); p.rect(10, 108, 2, 2, "#3a7ad0"); p.dot(7, 112, "#ffffff"); p.dot(11, 112, "#ffffff"); p.rect(5, 122, 8, 9, "#fff2dc"); p.line([(6, 125), (11, 125)], "#8a8a9c"); p.line([(6, 128), (11, 128)], "#8a8a9c"); p.rect(5, 144, 9, 3, "#8a8a98")
    for x, y in ((46, 147), (52, 143), (3, 148)):
        p.oval(x, y, 1.8, 2, "#b8783a"); p.rect(round(x) - 2, y - 3, 5, 2, "#5a3a24")
    for x, y in ((47, 137), (4, 135), (48, 122), (17, 118)):
        for a in range(8):
            p.line([(x, y), (x + 4 * cos(a * pi / 4), y + 4 * sin(a * pi / 4))], "#0a0a14")
        p.oval(x, y, 2.6, 2.6, "#0a0a14"); p.dot(x - 1, y, "#ffffff"); p.dot(x + 1, y, "#ffffff")
    for _ in range(60):
        x, y = p.r.randrange(W), p.r.randrange(30, H); p.line([(x, y), (x, y + 2)], "#a8d8e0")
    return p


def tarzan():
    p = Poster(152)
    p.sky(["#c8f0c0", "#7ac8a0", "#2f8a78", "#1a5a5a"], 0, 110); p.glow(66, 24, 34, "#fffbd0", 1)
    p.shade([(60, 0), (74, 0), (54, 96), (20, 96)], "#fffbd0", 4); p.shade([(84, 0), (96, 0), (96, 80), (70, 96)], "#fffbd0", 3)
    # misty giants, waterfall, hut in the crown
    for x, r in ((30, 4), (52, 3), (88, 5)):
        tube(p, [(x, 104), (x + 2, 50), (x - 1, 0)], r + 1, r, "#5aa890")
    p.rect(70, 40, 9, 62, "#a8e4e0"); p.rect(72, 40, 2, 62, "#ffffff"); p.rect(76, 42, 1, 60, "#ffffff"); p.poly([(66, 40), (84, 40), (82, 36), (68, 35)], "#3a8a6a")
    p.poly([(14, 60), (44, 60), (40, 65), (18, 65)], "#6a4628"); p.rect(19, 46, 19, 14, "#c89a5a"); p.rect(27, 50, 6, 10, "#5a3420"); p.rect(21, 50, 4, 4, "#ffe98a"); p.poly([(14, 48), (22, 37), (36, 36), (43, 48)], "#a8803a"); p.line([(17, 46), (24, 38)], "#e0c070"); p.line([(26, 46), (30, 37)], "#e0c070"); p.line([(38, 46), (34, 38)], "#7a5a24")
    for x in range(15, 44, 4):
        p.line([(x, 54), (x, 60)], "#8a6034")
    p.line([(14, 55), (18, 55)], "#8a6034"); p.line([(38, 55), (44, 55)], "#8a6034"); p.line([(17, 65), (22, 78)], "#6a4628", 2); p.line([(40, 65), (34, 78)], "#6a4628", 2)
    tube(p, [(28, 112), (30, 90), (28, 64)], 7, 6, "#4a3428"); curve(p, [(25, 110), (27, 90), (25, 66)], "#7a5a40", 2)
    # mossy branch, a slide for bare feet
    way = [(-4, 58), (14, 74), (38, 86), (62, 84), (84, 70), (104, 66)]
    tube(p, way, 7, 5, "#5a3a26"); curve(p, [(x, y - 4) for x, y in way], "#7ab84a", 3); curve(p, [(x, y + 3) for x, y in way], "#3a2418", 2)
    for x, y, h in ((8, 72, 14), (22, 84, 10), (72, 84, 14), (92, 72, 18)):
        curve(p, [(x, y), (x + 2, y + h * .6), (x, y + h)], "#3a8a44"); p.oval(x, y + h, 1, 2, "#7ac85a")
    # man surfing down the branch
    s, sd = "#d8965e", "#a8643a"; hr = "#5a3020"
    p.line([(53, 63), (63, 68), (68, 75)], s, 5); p.line([(68, 75), (73, 74)], s, 3); p.line([(50, 63), (42, 71), (44, 80)], sd, 5); p.line([(43, 81), (49, 81)], sd, 3)
    p.poly([(46, 44), (58, 42), (57, 58), (56, 64), (47, 64)], s); p.shade([(46, 44), (51, 44), (50, 64), (47, 64)], sd, 8); p.line([(52, 47), (53, 57)], sd); p.poly([(46, 60), (58, 58), (60, 67), (54, 72), (48, 68)], "#8a4a24"); p.line([(47, 60), (58, 58)], "#c88a4a")
    p.line([(48, 46), (38, 48), (28, 42)], sd, 4); p.line([(57, 45), (68, 42), (78, 47)], s, 4); p.oval(79, 47, 2, 2, s); p.oval(27, 41, 2, 2, sd)
    blob(p, [(50, 30), (56, 28), (52, 38), (44, 44), (34, 42), (40, 38), (36, 34), (44, 33)], hr); p.oval(56, 35, 5, 6, s); p.poly([(50, 34), (52, 28), (60, 28), (61, 33), (55, 32), (52, 40)], hr); p.dot(58, 35, INK); p.line([(57, 39), (60, 38)], "#ffffff"); p.dot(61, 36, sd); p.line([(52, 41), (54, 45)], s, 4)
    for x, y in ((36, 78), (32, 74), (28, 72)):
        p.line([(x, y), (x - 8, y - 6)], "#ffffff")
    # leaves as a frame
    for x, y, a0 in ((0, 0, 20), (100, 0, 110), (30, -6, 60), (0, 28, -10)):
        for a in range(a0, a0 + 70, 22):
            c, e = cos(a * pi / 180), sin(a * pi / 180)
            pts = [(x, y), (x + 13 * c - 6 * e, y + 13 * e + 6 * c), (x + 30 * c, y + 30 * e), (x + 13 * c + 6 * e, y + 13 * e - 6 * c)]
            blob(p, pts, ["#1f6a44", "#2f8a4a"][a // 22 % 2]); p.line([(x, y), (x + 28 * c, y + 28 * e)], "#7ac85a")
    p.sky(["#1f5a48", "#143c3a", "#0c2428"], 104, H)
    for x, y, q in ((4, 106, 9), (22, 108, 8), (78, 107, 9), (98, 104, 9), (60, 108, 7), (42, 108, 7)):
        p.oval(x, y, q, q * .6, "#1f5a48")
    # big hand of the gorilla, small hand of the man
    g, gl, gd = "#3e3a52", "#6a647e", "#262238"
    tube(p, [(20, 160), (36, 138)], 15, 12, gd); p.oval(40, 134, 16, 13, g)
    for pts in ([(28, 130), (18, 120), (15, 111)], [(33, 124), (28, 110), (27, 99)], [(41, 122), (40, 106), (41, 95)], [(49, 124), (53, 110), (56, 101)], [(53, 134), (63, 130), (69, 123)]):
        tube(p, pts, 5, 4, g); x, y = pts[-1]; p.oval(x, y + 1, 2.4, 2.8, gl); x, y = pts[1]; p.oval(x, y, 2.6, 2.4, gl)
    p.oval(40, 135, 12, 9, gl); curve(p, [(30, 132), (40, 130), (50, 134)], gd); curve(p, [(33, 140), (40, 136), (43, 128)], gd)
    h, hd = "#e8a870", "#b87444"
    tube(p, [(84, 158), (66, 146), (53, 137)], 7, 4.5, hd); tube(p, [(83, 157), (66, 144), (52, 135)], 6, 4, h); blob(p, [(38, 130), (46, 125), (55, 130), (56, 140), (46, 143), (39, 139)], h)
    for pts in ([(41, 131), (36, 121), (34, 115)], [(44, 129), (42, 117), (42, 109)], [(48, 129), (49, 118), (50, 111)], [(52, 131), (55, 123), (58, 117)], [(43, 139), (35, 139), (30, 135)]):
        tube(p, pts, 2.6, 1.6, hd); tube(p, [(x - .6, y) for x, y in pts], 2, 1.2, h)
    curve(p, [(42, 135), (47, 132), (53, 135)], hd)
    # sunshade and sketchbook of the lady visitor
    p.line([(86, 112), (92, 140)], "#8a5a34", 2); p.d.chord((73, 100, 99, 124), 170, 350, fill="#ffd84a")
    p.poly([(73, 115), (78, 117), (83, 113), (88, 115), (93, 109), (98, 110), (92, 103), (80, 103)], "#ffd84a"); p.line([(85, 100), (79, 116)], "#e0a02e"); p.line([(86, 100), (90, 113)], "#e0a02e"); p.line([(85, 100), (84, 97)], "#8a5a34")
    p.poly([(76, 137), (96, 133), (99, 146), (79, 150)], "#fffbe8"); p.poly([(76, 137), (79, 135), (99, 131), (96, 133)], "#c83a4a"); p.oval(88, 141, 4, 3.4, None, "#5a5a6a"); p.dot(86, 141, "#5a5a6a"); p.dot(89, 140, "#5a5a6a"); p.line([(82, 143), (81, 139)], "#5a5a6a")
    return p


def grinch():
    p = Poster(153)
    p.sky(["#0c1248", "#1f2f86", "#4a58c0", "#a89ae0"], 0, 100); p.stars(60, 70); moon(p, 27, 24, 17, "#fffbe0", "#f0e8c4")
    # crooked mountain, its tip bends over
    way = [(74, 122), (68, 92), (74, 70), (66, 50), (52, 40)]
    p.poly(smooth([(30, 124), (44, 100), (52, 84), (54, 66), (50, 54), (40, 46), (36, 40), (46, 36), (64, 40), (76, 52), (80, 70), (88, 92), (102, 108), (104, 126)]), "#8a9ee0"); p.poly(smooth([(30, 124), (44, 100), (52, 84), (54, 66), (50, 54), (40, 46), (36, 40), (46, 36), (58, 44), (62, 60), (62, 84), (54, 104), (46, 124)]), "#f0f6ff")
    p.poly(smooth([(76, 122), (72, 96), (74, 76), (70, 58), (62, 46), (70, 46), (77, 56), (80, 70), (88, 92), (102, 108), (102, 124)]), "#5a6cc0")
    for pts in ([(56, 92), (64, 88), (72, 92)], [(60, 72), (68, 68), (74, 72)], [(48, 110), (60, 104), (70, 108)]):
        curve(p, pts, "#c8d4f8")
    # path of the sleigh
    curve(p, [(96, 112), (84, 104), (70, 100), (56, 96)], "#ffffff"); 
    # sleigh on the summit, piled up to the stars
    r = "#d8202e"
    p.poly([(43, 27), (80, 26), (84, 12), (74, 2), (56, 1), (45, 10)], "#b01a2a"); blob(p, [(44, 27), (46, 12), (56, 4), (70, 3), (81, 11), (82, 27)], "#e02a36", "#a8162a", 4)
    for x, y, w, h, c, b in ((44, 5, 9, 8, "#3a9ae0", "#ffffff"), (56, -2, 10, 9, "#5cc84a", "#e8303e"), (69, 0, 9, 8, "#ffcf4a", "#a83ac8"), (78, 10, 8, 8, "#ff7ab8", "#ffffff"), (40, 14, 8, 8, "#a85ae0", "#ffe14a")):
        p.rect(x, y, w, h, c); p.rect(x + w // 2 - 1, y, 2, h, b); p.rect(x, y + h // 2, w, 1, b)
    p.oval(62, 13, 3, 3, "#ffe14a"); p.line([(54, 16), (59, 25)], "#ffffff", 2); p.d.arc((52, 10, 59, 18), 180, 360, fill="#ffffff", width=2)
    p.poly([(40, 26), (84, 25), (80, 35), (44, 35)], "#8a4a2a"); p.line([(40, 26), (84, 25)], "#ffcf4a", 2); p.line([(46, 35), (46, 39)], "#ffcf4a"); p.line([(76, 35), (76, 39)], "#ffcf4a"); curve(p, [(84, 38), (60, 40), (40, 39), (34, 34), (37, 30)], "#ffcf4a", 2)
    # green grump with cap, and the dog with one antler
    g, gd = "#6ab83a", "#3f8a2e"
    p.poly([(26, 40), (30, 24), (38, 24), (42, 40)], r); p.rect(26, 38, 16, 3, "#ffffff"); p.rect(29, 41, 3, 6, g); p.rect(36, 41, 3, 6, g); p.rect(25, 46, 7, 2, INK); p.rect(35, 46, 7, 2, INK); p.line([(37, 28), (44, 24), (46, 18)], r, 4); p.line([(31, 28), (24, 30), (20, 26)], r, 4); p.oval(19, 25, 2, 2, g); p.line([(18, 24), (16, 21)], g); p.line([(19, 24), (19, 20)], g)
    p.oval(33, 19, 6, 6, g); p.poly([(28, 22), (24, 23), (28, 25)], g); p.line([(29, 18), (32, 19)], gd, 1); p.dot(31, 20, "#ffe14a"); p.dot(35, 20, "#ffe14a"); p.line([(34, 19), (37, 17)], gd); curve(p, [(29, 23), (33, 24), (37, 21)], gd); p.poly([(27, 16), (39, 15), (32, 7), (24, 6), (21, 12), (26, 10)], r); p.rect(26, 15, 14, 2, "#ffffff"); p.oval(21, 13, 2, 2, "#ffffff")
    b = "#a8703a"
    p.poly([(20, 60), (26, 54), (34, 50), (44, 48), (46, 54), (32, 62)], "#f0f6ff"); p.oval(22, 50, 6, 4, b); p.oval(15, 45, 4, 3.6, b); p.oval(17, 47, 2, 4, "#7a4a24"); p.dot(13, 44, INK); p.dot(11, 46, INK); p.line([(16, 42), (17, 34), (21, 32)], "#d8b078"); p.line([(17, 37), (13, 34)], "#d8b078"); p.line([(27, 48), (31, 44)], b, 2); curve(p, [(20, 47), (32, 42), (40, 34)], "#e8303e")
    for x in (18, 21, 25):
        p.line([(x, 53), (x, 58)], b, 2)
    p.poly([(12, 60), (26, 56), (34, 58), (28, 66), (18, 64)], "#f0f6ff")
    # the village sings around its tree
    p.sky(["#e8f0ff", "#c0d0f8", "#90a4e4"], 112, H); p.oval(20, 118, 40, 9, "#e8f0ff"); p.oval(84, 120, 36, 9, "#d8e4ff")
    for x, y, w, h, c, q in ((4, 116, 13, 18, "#ff8a5a", 3), (22, 113, 11, 15, "#5ac8c0", -3), (74, 115, 12, 17, "#ffcf5a", 3), (90, 118, 11, 20, "#e87ac0", -3)):
        p.poly([(x, y), (x + 1, y - h), (x + w - 1, y - h), (x + w, y)], c); p.oval(x + w / 2, y - h, w * .7, 4, "#ffffff"); curve(p, [(x + 2, y - h), (x + w / 2 - q * .3, y - h - 7), (x + w / 2 + q, y - h - 12)], "#ffffff", 5); p.line([(x + w - 3, y - h - 2), (x + w - 2 + q // 2, y - h - 9)], "#7a4a8a", 2); p.oval(x + w / 2, y - h * .62, 2, 2.4, "#fff2a0"); p.rect(round(x + w / 2) - 2, y - 7, 5, 7, "#5a2a5a"); p.d.chord((x + w / 2 - 2, y - 10, x + w / 2 + 2, y - 4), 180, 360, fill="#5a2a5a")
    p.glow(54, 104, 18, "#fff2a0", .7); 
    for i in range(4):
        p.poly([(54 + i % 2 * 2 - 1, 82 + i * 7), (54 - 5 - i * 3, 94 + i * 8), (54 + 5 + i * 3, 94 + i * 8)], "#2f9a54"); curve(p, [(50 - i * 3, 93 + i * 8), (54, 95 + i * 8), (59 + i * 3, 91 + i * 8)], "#ffe14a")
        p.oval(51 - i * 2, 90 + i * 8, 1.4, 1.4, "#e8303e"); p.oval(57 + i * 2, 91 + i * 8, 1.4, 1.4, "#3fb8f0")
    sparkle(p, 54, 80, 4, "#ffe14a"); p.oval(54, 80, 1.6, 1.6, "#ffffff")
    cs = ["#e8303e", "#3a9ae0", "#ffcf4a", "#5cb84a", "#a85ae0", "#ff8a3a"]
    for i in range(13):
        a = pi * i / 12; x, y = 54 - 34 * cos(a), 124 + 8 * sin(a)
        p.poly([(x - 2, y - 5), (x + 2, y - 5), (x + 3, y), (x - 3, y)], cs[i % 6]); p.oval(x, y - 7, 2, 2, "#ffd0b0"); p.poly([(x - 2, y - 8), (x + 2, y - 8), (x, y - 12)], cs[(i + 2) % 6]); p.dot(x, y - 6, "#8a1a24"); p.line([(x + 2, y - 4), (x + 5, y - 3)], cs[i % 6])
    # furry hand steals a bauble from the garland
    curve(p, [(0, 138), (24, 146), (50, 141), (74, 147)], "#2f8a4a", 3)
    for i, x in enumerate(range(4, 70, 9)):
        p.oval(x, 141 + (x * 5) % 4, 1.6, 2, cs[i % 6])
    tube(p, [(104, 150), (90, 145)], 11, 10, r); tube(p, [(86, 142), (83, 141)], 11, 11, "#ffffff"); p.oval(77, 137, 9, 9, g)
    for i in range(16):
        a = i * 2 * pi / 16; p.line([(77 + 8 * cos(a), 137 + 8 * sin(a)), (77 + 12 * cos(a + .25), 137 + 12 * sin(a + .25))], g, 2)
    p.glow(42, 143, 13, "#ffe0d0", .5); p.oval(40, 142, 8, 8, "#a8122a"); p.oval(39, 141, 7, 7, "#e8203a"); p.oval(36, 138, 2, 2, "#ffffff"); curve(p, [(33, 143), (40, 146), (47, 143)], "#ffcf4a", 2); p.rect(38, 131, 5, 4, "#ffcf4a")
    for pts in ([(80, 131), (78, 120), (72, 114), (67, 114)], [(76, 132), (69, 122), (60, 119), (54, 122)], [(72, 135), (61, 129), (50, 127), (42, 131)], [(74, 142), (64, 146), (55, 146), (49, 142)]):
        tube(p, pts, 4, 2, gd); tube(p, [(x, y - .6) for x, y in pts], 3, 1.2, g); x, y = pts[-1]; p.oval(x, y, 1.4, 1, "#f0f4b0")
    curve(p, [(74, 134), (78, 139), (75, 143)], gd)
    for _ in range(50):
        p.dot(p.r.randrange(W), p.r.randrange(130), "#ffffff")
    return p


def spirited_away():
    p = Poster(154)
    p.sky(["#1a1a5a", "#4a2f8a", "#b0508a", "#ff9a6a"], 0, 96); p.stars(40, 40)
    # bath house of the spirits, storey on storey
    r, rd, w = "#c8302e", "#7a1a2a", "#ffd86a"
    p.rect(84, 4, 6, 24, "#5a2a3a"); cloud(p, 88, 2, 7, "#d8c0d8")
    for x, y, wd, h in ((60, 22, 26, 16), (54, 40, 38, 18), (48, 60, 50, 22)):
        p.rect(x, y, wd, h, r); p.rect(x + wd - 4, y, 4, h, rd)
        for q in range(x + 2, x + wd - 4, 6):
            p.rect(q, y + 5, 4, 7, w); p.rect(q + 2, y + 5, 1, 7, "#b8701e"); p.rect(q, y + 8, 4, 1, "#b8701e")
        p.rect(x - 1, y + h - 4, wd + 2, 2, "#ffb04a"); p.poly([(x - 8, y + 3), (x - 3, y), (x + 3, y - 6), (x + wd - 3, y - 6), (x + wd + 3, y), (x + wd + 8, y + 3)], "#1f6a5e"); p.line([(x - 8, y + 3), (x + wd + 8, y + 3)], "#6ad0a8")
        for q in range(x, x + wd, 4):
            p.line([(q, y - 5), (q - 1, y + 1)], "#3a8a78")
    p.poly([(64, 16), (73, 6), (82, 16)], "#1f6a5e"); p.line([(64, 16), (82, 16)], "#6ad0a8"); p.oval(73, 12, 1.6, 1.6, w)
    p.poly([(44, 82), (100, 82), (100, 104), (50, 104)], "#3a2a4a"); p.rect(66, 66, 12, 18, "#3a1020"); p.rect(64, 68, 16, 7, "#2a4ab0"); p.oval(72, 71, 2, 2, "#ffffff"); p.line([(69, 69), (69, 74)], "#1a2f7a"); p.line([(75, 69), (75, 74)], "#1a2f7a")
    # white dragon winding through the evening sky
    way = [(46, 60), (34, 66), (18, 60), (10, 46), (20, 36), (36, 38), (44, 28), (36, 16), (24, 16)]
    tube(p, [(x + 1, y + 1) for x, y in way], 2, 5, "#8a9ad0"); tube(p, way, 1.4, 4.4, "#f4fbff")
    curve(p, [(x, y - 4 * i / 9) for i, (x, y) in enumerate(way)], "#2fb8a0", 2)
    for x, y in smooth(way, False, 2)[2:-2]:
        p.line([(x, y - 3), (x + 2, y - 7)], "#5ad8b8")
    blob(p, [(28, 10), (22, 9), (14, 13), (9, 17), (10, 21), (18, 21), (27, 22)], "#f4fbff"); p.line([(10, 19), (18, 19)], "#8a9ad0"); p.dot(19, 14, "#1f7a4a"); p.dot(20, 14, "#1f7a4a"); p.dot(10, 16, INK); curve(p, [(25, 9), (30, 5), (36, 6)], "#d8b078", 1); curve(p, [(27, 11), (33, 9), (38, 11)], "#d8b078"); curve(p, [(11, 18), (6, 22), (4, 28)], "#c8e8f0"); p.line([(28, 20), (34, 12)], "#2fb8a0", 3); curve(p, [(32, 40), (36, 45), (33, 48)], "#f4fbff", 2); curve(p, [(14, 58), (10, 62), (13, 65)], "#f4fbff", 2)
    for x, y in ((50, 14), (54, 20), (46, 9), (58, 11), (52, 28)):
        p.line([(x - 2, y - 1), (x, y), (x + 2, y - 1)], "#ffffff"); p.dot(x, y + 1, "#ffffff")
    # calm water, the train runs on it
    p.sky(["#ff9a6a", "#8a5a9a", "#3a4a8a", "#1a2a5a"], 92, H)
    p.rect(0, 92, 48, 2, "#5a3a6a"); p.rect(4, 82, 38, 9, "#c8a04a"); p.rect(4, 82, 38, 2, "#8a3a2a"); p.rect(4, 88, 38, 3, "#8a3a2a")
    for x in range(7, 40, 6):
        p.rect(x, 85, 4, 3, "#fff6c0"); p.line([(x, 95), (x + 3, 95)], "#ffe8a0"); p.line([(x + 1, 97), (x + 3, 97)], "#ffe8a0")
    ripples(p, 94, 112, "#ffd0a0", 20, 8, 0, 60)
    # arched red bridge
    p.poly([(-2, 130), (24, 118), (54, 114), (84, 118), (102, 126), (102, 142), (84, 134), (54, 130), (24, 134), (-2, 146)], "#8a2030"); p.shade([(-2, 130), (24, 118), (54, 114), (84, 118), (102, 126), (102, 132), (54, 122), (-2, 137)], "#e0603e", 9)
    f = lambda x: 114 + ((x - 54) / 52) ** 2 * 13
    # girl and the silent guest
    p.poly([(56, 128), (55, 104), (58, 88), (66, 80), (74, 88), (77, 104), (76, 128)], "#120c22"); p.shade([(55, 104), (77, 104), (76, 130), (56, 130)], "#3a2a5a", 4); p.oval(66, 86, 7.6, 9, "#120c22"); p.line([(60, 100), (46, 106)], "#120c22", 3); p.oval(45, 106, 2, 2, "#3a2a5a")
    p.oval(65, 87, 5.4, 7, "#f8f4ec"); p.oval(62.5, 85, 1.4, 1, INK); p.oval(68, 85, 1.4, 1, INK); p.line([(63, 91), (67, 91)], INK); p.dot(61, 89, "#e8a0a8"); p.dot(69, 89, "#e8a0a8")
    for x, y in ((43, 103), (45, 101), (47, 103), (44, 110)):
        p.oval(x, y, 1.6, 1.4, "#ffcf4a"); p.dot(x, y - 1, "#fff6b0")
    s, pk = "#f0c09a", "#f0709a"
    p.poly([(26, 116), (38, 116), (39, 128), (33, 128), (32, 121), (31, 128), (25, 128)], pk); p.poly([(26, 104), (38, 104), (39, 117), (25, 117)], pk); p.poly([(30, 104), (35, 104), (32, 109)], "#ffffff"); p.rect(26, 111, 13, 2, "#3a6ad0"); p.line([(37, 106), (42, 112)], pk, 3); p.oval(43, 112, 1.4, 1.4, s); p.line([(27, 106), (23, 112)], pk, 3); p.oval(32, 97, 5.6, 6, s); p.poly([(26, 97), (27, 90), (33, 88), (39, 92), (38, 96), (32, 94), (28, 99)], "#4a2a24"); curve(p, [(26, 94), (20, 95), (18, 101)], "#4a2a24", 3); p.dot(22, 95, "#b070e0"); p.dot(33, 97, INK); p.dot(36, 97, INK); p.line([(33, 100), (35, 100)], "#c85a5a")
    # rail and lanterns in front
    for x in range(0, 101, 14):
        y = f(x); p.rect(x, round(y) + 4, 3, 16, "#e0402e"); p.rect(x, round(y) + 4, 1, 16, "#ff8a5a"); p.rect(x - 1, round(y) + 2, 5, 3, "#ffcf4a")
    curve(p, [(x, f(x) + 8) for x in range(-4, 106, 10)], "#e0402e", 3); curve(p, [(x, f(x) + 15) for x in range(-4, 106, 10)], "#e0402e", 2)
    p.sky(["#1f2f62", "#121c44"], 142, H); p.poly([(0, 141), (24, 134), (54, 131), (84, 135), (100, 142), (100, 150), (0, 150)], "#1a2452")
    for x, y in ((8, 100), (94, 98)):
        p.line([(x, y - 10), (x, y + 32)], "#5a2030", 2); p.glow(x, y, 13, "#ffb04a", .8); p.oval(x, y, 5, 6, "#ff5a3a"); p.oval(x, y, 3, 5, "#ffd07a"); p.rect(x - 3, y - 7, 7, 2, INK); p.rect(x - 3, y + 6, 7, 2, INK)
    for x, y, c in ((16, 143, "#ff7ab0"), (32, 145, "#ffe14a"), (48, 141, "#8af0d0"), (66, 144, "#ff9a4a"), (84, 143, "#b8a0ff")):  # soot with star sweets
        for a in range(10):
            p.line([(x, y), (x + 5 * cos(a * pi / 5), y + 5 * sin(a * pi / 5))], "#05040c")
        p.oval(x, y, 3.4, 3.4, "#05040c"); p.oval(x - 1.6, y - 1, 1, 1, "#ffffff"); p.oval(x + 1.6, y - 1, 1, 1, "#ffffff"); sparkle(p, x + 7, y + 1, 1, c)
    return p


def lilo():
    p = Poster(155)
    p.sky(["#2a1f7a", "#8a3a9a", "#ff6a7a", "#ffb85a", "#fff0a0"], 0, 82); p.stars(44, 34); p.glow(54, 74, 40, "#fff6c0", .7); p.oval(54, 76, 17, 17, "#fffbe0")
    # little red ship falls from the stars
    for i in range(26):
        p.line([(96 - i * .9, 2 + i * .7), (99 - i * .9, 0 + i * .7)], p.r.choice(["#ffe98a", "#ff9a3a", "#ffffff"]))
    blob(p, [(62, 30), (68, 22), (78, 19), (82, 24), (76, 31), (68, 34)], "#e0303e", "#8a1a3a", 5); p.oval(70, 26, 4, 3.4, "#9ae8ff"); p.dot(69, 25, "#ffffff"); p.poly([(72, 20), (76, 12), (80, 19)], "#ffcf4a"); p.poly([(76, 31), (82, 36), (81, 26)], "#ffcf4a")
    # volcano islands, sea and a rolling wave with a surfer
    p.poly([(0, 82), (0, 62), (12, 48), (17, 48), (32, 72), (44, 82)], "#5a3a8a"); p.poly([(12, 48), (17, 48), (24, 60), (18, 57), (13, 60), (8, 53)], "#8a5aa8"); p.poly([(76, 82), (90, 66), (100, 64), (100, 82)], "#6a4090")
    p.sky(["#ffb86a", "#3ac0c0", "#1f98b8", "#1f78a8"], 80, 116); ripples(p, 82, 96, "#fff2b8", 26)
    blob(p, [(100, 74), (84, 70), (70, 76), (64, 88), (56, 98), (40, 106), (40, 116), (102, 116)], "#1fb0c0"); blob(p, [(94, 82), (82, 78), (74, 84), (72, 96), (62, 106), (80, 110), (102, 106)], "#0f8aa8"); curve(p, [(100, 74), (84, 70), (70, 76), (64, 88), (56, 98), (40, 106)], "#ffffff", 3); curve(p, [(96, 82), (83, 78), (75, 85), (73, 95)], "#8af0ec", 2); curve(p, [(100, 90), (88, 87), (82, 94), (80, 104)], "#5ad8dc")
    for x, y in ((66, 78), (62, 84), (57, 92), (76, 68), (88, 66), (52, 98)):
        p.oval(x, y, 2.4, 2, "#ffffff")
    p.poly([(76, 92), (86, 87), (97, 82), (93, 88), (84, 93)], "#ffe14a"); p.line([(79, 92), (95, 83)], "#ff5a7a"); person(p, 87, 87, 19, "#a85a34", la=(-.42, -.62), ra=(.42, -.82), ll=(-.2, .02), rl=(.16, -.12), w=3, head="#2a1420"); p.rect(85, 72, 5, 4, "#ff5a7a"); p.rect(85, 77, 5, 3, "#ff5a7a"); p.line([(86, 69), (81, 72)], "#2a1420", 2)
    tube(p, [(4, 124), (8, 84), (17, 42)], 3.4, 2, "#5a3040")
    for y in range(48, 120, 6):
        x = 16.5 - (y - 42) * .16; p.line([(x - 2, y), (x + 2, y + 1)], "#8a5058")
    for a, q in ((195, 24), (165, 20), (235, 22), (270, 20), (305, 25), (345, 30), (20, 26)):
        ex, ey = 17 + q * cos(a * pi / 180), 40 + q * .8 * sin(a * pi / 180); mx, my = (17 + ex) / 2, (40 + ey) / 2 - 5
        blob(p, [(17, 40), (mx, my - 3), (ex, ey + 6), (mx, my + 4)], "#1f7a5a"); curve(p, [(17, 40), (mx, my), (ex, ey + 5)], "#5ad08a")
    p.oval(15, 43, 2.4, 2.4, "#7a4a34"); p.oval(20, 43, 2.4, 2.4, "#8a5a3c")
    # sand; the two friends seen from behind
    p.sky(["#ffe0a0", "#f0bc78", "#c88a5a"], 114, H); curve(p, [(0, 118), (24, 113), (50, 116), (76, 113), (100, 116)], "#ffffff", 3)
    p.oval(48, 144, 34, 4, "#a86a4a")
    r, sk = "#e0283a", "#b8703e"
    blob(p, [(24, 144), (24, 126), (30, 114), (40, 112), (47, 118), (50, 132), (50, 144)], r)
    for x, y in ((28, 126), (45, 124), (30, 138), (44, 138), (37, 142)):
        for a in (30, 150, 270):
            p.line([(x, y), (x + 3 * cos(a * pi / 180), y + 3 * sin(a * pi / 180))], "#ffd0c0", 1)
    p.line([(28, 118), (22, 130), (20, 140)], sk, 4); p.oval(20, 141, 2.4, 2, sk); blob(p, [(27, 108), (28, 96), (37, 91), (46, 96), (47, 108), (46, 124), (40, 130), (33, 130), (27, 122)], "#241222"); curve(p, [(33, 97), (31, 110), (33, 124)], "#4a2a4a"); curve(p, [(41, 97), (43, 110), (41, 125)], "#4a2a4a")
    for x, y in ((29, 98), (32, 95), (28, 102)):
        p.oval(x, y, 1.6, 1.6, "#ff7ab0"); p.dot(x, y, "#ffe14a")
    b, bd, bl = "#3a78d8", "#1f4a9a", "#7ab4f4"
    blob(p, [(54, 144), (53, 130), (58, 120), (67, 118), (76, 122), (80, 134), (78, 146)], b); blob(p, [(61, 122), (67, 120), (73, 124), (71, 136), (67, 140), (62, 134)], bd)
    for q in (-1, 1):
        blob(p, [(67 + q * 7, 110), (67 + q * 13, 98), (67 + q * 23, 92), (67 + q * 25, 100), (67 + q * 20, 107), (67 + q * 11, 114)], b); blob(p, [(67 + q * 12, 105), (67 + q * 17, 98), (67 + q * 22, 95), (67 + q * 22, 101), (67 + q * 16, 106)], bd)
    blob(p, [(67, 100), (76, 104), (80, 112), (76, 121), (67, 124), (58, 121), (54, 112), (58, 104)], b); blob(p, [(63, 101), (67, 98), (71, 101), (69, 108), (65, 108)], bd); p.line([(66, 101), (64, 95)], b, 2); p.line([(68, 101), (70, 95)], b, 2); p.line([(60, 104), (63, 102)], bl, 2)
    tube(p, [(57, 124), (50, 128), (42, 126)], 3.4, 3, b)
    for h in (-2, 0, 2):
        p.dot(39, 126 + h, bd); p.dot(40, 126 + h, bd)
    p.oval(68, 144, 3, 2.4, bd)
    # ukulele, record player, flower chain, board
    blob(p, [(2, 140), (6, 131), (13, 133), (17, 129), (22, 132), (20, 141), (14, 142), (10, 149), (3, 148)], "#c8803a", "#8a4e20", 4); p.oval(12, 139, 2.6, 2.6, "#3a1a14"); p.line([(7, 132), (4, 118)], "#6a3a1e", 3); p.rect(1, 113, 6, 5, "#6a3a1e"); p.line([(12, 142), (5, 118)], "#fff2dc")
    p.rect(80, 134, 20, 13, "#3fb0a0"); p.rect(80, 134, 20, 2, "#8af0dc"); p.oval(90, 133, 9, 3, INK); p.oval(90, 133, 3, 1, "#ff5a7a"); p.line([(98, 134), (98, 129), (93, 131)], "#ffffff"); p.rect(83, 139, 10, 5, "#1f6a6a"); p.dot(96, 140, "#ffcf4a"); p.dot(96, 143, "#ffcf4a")
    for x, y, c in ((86, 122, "#ff7ad0"), (95, 116, "#ffe14a"), (92, 126, "#5cf0c8")):
        p.oval(x, y, 1.6, 1.4, c); p.line([(x + 1, y), (x + 1, y - 6), (x + 4, y - 5)], c)
    for i in range(8):
        a = pi * i / 7; x, y = 48 - 9 * cos(a), 144 + 3 * sin(a); p.oval(x, y, 1.6, 1.6, ["#ff7ab0", "#ffffff", "#ffd23f"][i % 3])
    return p


def incredibles():
    p = Poster(156)
    p.rect(0, 0, W, H, "#ff8a1e"); rays(p, 50, 78, "#ffc83a", 16, 160, .5, 5); p.glow(50, 78, 52, "#fff2a0", .8)
    # volcano island with a base and a monorail
    p.poly([(0, 84), (0, 74), (14, 62), (24, 40), (36, 40), (46, 60), (62, 74), (100, 80), (100, 90), (0, 90)], "#4a2a5a"); p.poly([(24, 40), (36, 40), (46, 60), (62, 74), (44, 72), (34, 54)], "#7a3a5a"); p.poly([(24, 40), (36, 40), (33, 48), (30, 44), (27, 52)], "#ffe14a"); cloud(p, 34, 32, 8, "#c8506a"); cloud(p, 26, 24, 6, "#e87a6a")
    p.line([(0, 76), (30, 70), (66, 78)], "#e8ecf4", 1); p.rect(16, 69, 9, 4, "#ffffff"); p.rect(17, 70, 7, 1, INK)
    for x in (8, 28, 48):
        p.line([(x, 74), (x, 88)], "#c8c0d0")
    # ball robot with grasping legs
    m, md, ml = "#6a7488", "#3a4258", "#aab4c4"
    for pts in ([(62, 34), (46, 20), (42, 40), (48, 52)], [(88, 34), (100, 26), (98, 50), (92, 62)], [(68, 42), (58, 52), (62, 66), (56, 74)], [(84, 42), (90, 52), (84, 68), (88, 78)]):
        tube(p, pts, 2.6, 2, md); x, y = pts[-1]; both(p, x, [(x, y - 1), (x - 5, y + 2), (x - 3, y + 7), (x - 2, y + 3)], INK)
        for x, y in smooth(pts, False, 3)[1:-1]:
            p.dot(round(x), round(y), ml)
    p.oval(76, 28, 17, 17, md); p.oval(75, 27, 16, 16, m); p.oval(70, 20, 7, 5, ml); p.d.arc((60, 12, 92, 44), 20, 80, fill=INK, width=2); p.line([(60, 32), (92, 32)], md); p.oval(75, 28, 6, 6, INK); p.oval(75, 28, 4, 4, "#ff2a2e"); p.oval(74, 27, 1.4, 1.4, "#ffffff"); p.line([(75, 10), (75, 21)], md)
    # skyline of the fifties
    p.r.seed(2); skyline(p, 116, "#c8402a", "#ffe98a", 14, 28, 9); p.sky(["#8a2a3a", "#4a1a3a"], 112, H)
    # the family strikes a pose: all in red with black masks
    r, rd, k, s, y = "#e0202e", "#9a1028", "#17101e", "#f0c09a", "#ffb02e"
    # stretched arm of the mother runs around everybody
    curve(p, [(24, 95), (12, 86), (4, 98), (3, 120), (9, 128)], r, 4); p.oval(10, 129, 3, 2.6, k); curve(p, [(29, 94), (42, 70), (68, 58), (91, 72), (95, 94)], r, 4); p.oval(95, 97, 2.6, 3, k)
    # father
    for q in (-1, 1):
        p.line([(58 + q * 4, 122), (58 + q * 8, 142)], r, 7); p.poly([(58 + q * 4, 134), (58 + q * 12, 134), (58 + q * 14, 146), (58 + q * 5, 146)], k)
    trunk, arms = [(40, 88), (52, 84), (64, 84), (76, 88), (78, 98), (69, 112), (67, 124), (49, 124), (47, 112), (38, 98)], ([(40, 92), (34, 104), (42, 114)], [(76, 92), (83, 104), (74, 114)])
    blob(p, [(58 + (x - 58) * 1.07, y - 1) for x, y in trunk], "#5a0a1e")
    for arm in arms:
        tube(p, arm, 7, 5, "#5a0a1e")
    blob(p, trunk, r, rd, 3)
    for arm in arms:
        tube(p, arm, 6, 4, r)
    p.oval(43, 115, 4, 4, k); p.oval(73, 115, 4, 4, k); p.poly([(48, 118), (68, 118), (66, 128), (58, 131), (50, 128)], k); p.rect(48, 116, 21, 3, y)
    curve(p, [(50, 96), (58, 100), (66, 96)], rd); p.line([(58, 88), (58, 112)], rd)
    blob(p, [(51, 74), (54, 66), (62, 66), (66, 74), (65, 84), (58, 88), (52, 84)], s); p.poly([(50, 74), (52, 65), (58, 62), (65, 65), (66, 73), (62, 69), (55, 69)], "#e8c04a"); p.poly([(50, 74), (66, 74), (65, 79), (60, 79), (58, 77), (56, 79), (51, 79)], k); p.rect(53, 75, 3, 2, "#ffffff"); p.rect(61, 75, 3, 2, "#ffffff"); p.line([(55, 83), (61, 83)], "#a85a4a")
    # mother
    p.line([(25, 112), (21, 136)], r, 5); p.line([(28, 112), (33, 136)], r, 5); p.poly([(19, 126), (24, 126), (22, 140), (15, 140)], k); p.poly([(30, 126), (35, 126), (38, 140), (31, 140)], k); blob(p, [(21, 92), (32, 92), (30, 102), (34, 113), (20, 113), (24, 102)], r); p.poly([(20, 108), (34, 108), (32, 116), (27, 119), (22, 116)], k); p.rect(20, 106, 14, 2, y); p.oval(27, 82, 7, 7, "#a84a1e"); p.oval(27, 84, 5, 6, s); p.poly([(21, 82), (23, 76), (31, 76), (33, 82), (27, 79)], "#a84a1e"); p.poly([(21, 82), (33, 82), (32, 86), (28, 86), (27, 84), (26, 86), (22, 86)], k); p.rect(23, 83, 2, 2, "#ffffff"); p.rect(29, 83, 2, 2, "#ffffff"); p.line([(26, 89), (28, 89)], "#a8303e")
    # daughter in a globe of force
    p.glow(86, 120, 20, "#c8a0ff", .5); p.oval(86, 121, 13.5, 18, None, "#e8d8ff", 2); p.d.arc((75, 106, 97, 136), 190, 240, fill="#ffffff", width=2)
    p.line([(84, 126), (83, 134)], r, 3); p.line([(88, 126), (89, 134)], r, 3); p.rect(81, 131, 4, 6, k); p.rect(88, 131, 4, 6, k); p.poly([(82, 114), (90, 114), (91, 127), (81, 127)], r); p.rect(82, 122, 9, 2, y); p.rect(82, 124, 9, 3, k); p.line([(82, 116), (77, 111)], r, 3); p.line([(90, 116), (95, 111)], r, 3); blob(p, [(80, 108), (82, 101), (87, 100), (92, 103), (92, 116), (88, 114), (82, 117)], "#241a3a"); p.oval(86, 108, 3.6, 4.4, s); p.rect(82, 106, 8, 3, k); p.dot(84, 107, "#ffffff"); p.dot(88, 107, "#ffffff")
    # son races past, baby glows
    for i, c in enumerate(("#ffcf4a", "#ff8a3a", "#ffffff", "#ffcf4a")):
        p.line([(0, 136 + i * 3), (18 - i, 136 + i * 3)], c)
    p.line([(20, 141), (12, 147)], r, 3); p.line([(22, 141), (30, 145), (28, 149)], r, 3); p.poly([(18, 132), (26, 130), (25, 142), (18, 142)], r); p.line([(24, 134), (31, 137)], r, 2); p.line([(20, 134), (13, 137)], r, 2); p.oval(24, 126, 4.4, 4.6, s); p.poly([(19, 126), (17, 120), (27, 119), (29, 123), (22, 124)], "#ffd84a"); p.rect(20, 125, 9, 3, k); p.dot(23, 126, "#ffffff"); p.dot(27, 126, "#ffffff"); p.rect(18, 139, 8, 2, y)
    p.glow(57, 140, 13, "#fff2a0", 1); p.oval(57, 145, 5, 5, r); p.oval(57, 137, 4.6, 4.6, s); p.rect(52, 135, 10, 3, k); p.dot(55, 136, "#ffffff"); p.dot(59, 136, "#ffffff"); curve(p, [(57, 133), (58, 129), (60, 131)], "#5a3420"); p.dot(57, 140, "#a8303e"); p.line([(53, 143), (49, 139)], r, 2); p.line([(61, 143), (65, 139)], r, 2); p.rect(53, 146, 9, 2, y)
    return p


def polar_express():
    p = Poster(157)
    p.sky(["#060a2a", "#10205a", "#2a4a9a", "#6a8ad0"], 0, 92); p.stars(80, 60)
    for i, c in enumerate(["#3fdcb0", "#8af0c0", "#b77bff"]):
        for x in range(0, W):
            y = 8 + i * 6 + 5 * sin(x / 14 + i); p.shade([(x, y), (x + 1, y), (x + 1, y + 10), (x, y + 10)], c, 4)
    # peaks with the glow of the city at the pole
    p.glow(82, 48, 18, "#ffd86a", .8); p.poly([(0, 92), (0, 62), (14, 44), (28, 66), (44, 52), (62, 72), (78, 56), (100, 70), (100, 92)], "#3a5aa8"); p.poly([(14, 44), (21, 55), (14, 53), (8, 53)], "#ffffff"); p.poly([(44, 52), (51, 60), (44, 59), (38, 58)], "#ffffff")
    for x, h in ((74, 6), (78, 11), (82, 15), (86, 10), (90, 7)):
        p.rect(x, 58 - h, 4, h + 4, "#c83a4a"); p.poly([(x - 1, 58 - h), (x + 4, 58 - h), (x + 1.5, 52 - h)], "#ffffff"); p.dot(x + 1, 61 - h, "#ffe98a"); p.dot(x + 2, 64 - h, "#ffe98a")
    sparkle(p, 83, 32, 4, "#fff2a0"); p.oval(83, 32, 1, 1, "#ffffff")
    p.sky(["#c8d8f8", "#a0b4e8", "#7088cc"], 88, H)
    # carriages behind in the curve
    for x, y, w, h in ((3, 74, 15, 10), (19, 73, 16, 13), (74, 72, 1, 1)):
        p.rect(x, y, w, h, "#2a4a3a"); p.rect(x, y - 2, w, 3, "#ffffff"); p.rect(x, y + h - 3, w, 1, "#ffcf4a")
        for q in range(x + 2, x + w - 2, 4):
            p.rect(q, y + 3, 3, 4, "#ffe98a")
    # steam
    for x, y, q in ((62, 30, 7), (72, 22, 9), (86, 16, 11), (54, 36, 5)):
        cloud(p, x, y, q, "#e0e8fc", "#a8b8e4")
    for x, y, h in ((4, 104, 30), (92, 106, 44), (80, 98, 26)):
        pine(p, x, y, h, "#1a4a48", "#ffffff")
    # locomotive from the front
    k, kl, g = "#14141f", "#3e4258", "#ffcf4a"
    p.poly([(28, 58), (72, 58), (74, 110), (26, 110)], k); p.poly([(26, 58), (74, 58), (68, 50), (32, 50)], kl); p.line([(26, 58), (74, 58)], "#ffffff", 2); p.rect(29, 62, 6, 12, "#ffe98a"); p.rect(65, 62, 6, 12, "#ffe98a"); p.rect(45, 38, 10, 14, k); p.rect(43, 36, 14, 4, kl); p.line([(43, 36), (56, 36)], "#8a92aa")
    p.oval(50, 78, 21, 21, k); p.oval(50, 78, 20, 20, None, kl, 2); p.oval(50, 78, 16, 16, "#23263a"); p.oval(50, 78, 16, 16, None, "#5a6078")
    for a in range(0, 360, 30):
        p.dot(round(50 + 14 * cos(a * pi / 180)), round(78 + 14 * sin(a * pi / 180)), "#a8b0c8")
    p.d.arc((31, 59, 69, 97), 200, 250, fill="#8a92aa", width=2)
    p.glow(50, 70, 19, "#fff2b0", 1); p.oval(50, 70, 8, 8, g); p.oval(50, 70, 6.4, 6.4, "#ffffff"); p.oval(50, 88, 4, 3, g); p.oval(50, 88, 2.6, 1.8, "#c83a3e")
    p.line([(34, 104), (66, 104)], "#c83a3e", 5); p.rect(30, 100, 5, 7, g); p.rect(65, 100, 5, 7, g); p.oval(40, 104, 2, 2, "#c4ccd8"); p.oval(60, 104, 2, 2, "#c4ccd8"); p.poly([(33, 108), (67, 108), (76, 124), (50, 128), (24, 124)], "#2a2d42")
    for i in range(9):
        p.line([(35 + i * 3.75, 108), (26 + i * 6, 125 - abs(i - 4) * -.2)], "#a03040" if i % 2 else "#5a6078", 1)
    for x, y, q in ((20, 108, 8), (14, 113, 7), (80, 108, 8), (87, 113, 7), (26, 118, 5), (74, 118, 5)):
        cloud(p, x, y, q, "#f4f8ff", "#c0d0f4")
    # shine on the rails
    p.shade([(44, 118), (56, 118), (74, 150), (26, 150)], "#fff2b0", 6); p.line([(42, 126), (32, 150)], "#4a5478", 2); p.line([(58, 126), (68, 150)], "#4a5478", 2)
    for i in range(5):
        p.line([(40 - i * 2.4, 130 + i * 5), (60 + i * 2.4, 130 + i * 5)], "#6a4a4a", 1 + i // 2)
    # boy in dressing gown and slippers
    b = "#3a5ab8"
    p.oval(20, 146, 10, 2, "#5a70b8"); p.rect(16, 139, 3, 6, "#e8c8a8"); p.rect(22, 139, 3, 6, "#e8c8a8"); p.rect(15, 143, 5, 3, "#8a4a2a"); p.rect(21, 143, 5, 3, "#8a4a2a"); p.poly([(14, 120), (26, 120), (29, 141), (12, 141)], b); p.line([(13, 130), (27, 130)], "#c83a3e", 2); p.line([(22, 131), (24, 137)], "#c83a3e"); p.line([(14, 122), (11, 132)], b, 4); p.line([(26, 122), (32, 116), (34, 111)], b, 4); p.oval(35, 109, 1.8, 1.8, "#f0c09a"); p.oval(20, 113, 6, 6.4, "#6a3a1e"); p.line([(17, 120), (23, 120)], "#ffffff", 2)
    p.line([(12, 134), (27, 134)], "#2a4290"); p.line([(20, 121), (20, 128)], "#2a4290")
    # golden ticket, silver bell with ribbon
    p.poly([(46, 138), (74, 130), (78, 143), (50, 150)], "#b8781e"); p.poly([(47, 139), (73, 131), (77, 142), (51, 149)], g); p.poly([(50, 140), (72, 134), (74, 140), (53, 146)], "#ffe98a")
    for x, y in ((55, 142), (59, 140), (57, 144), (69, 136), (71, 139), (67, 139)):
        p.rect(x, y, 2, 2, "#5a4a8a")
    sparkle(p, 74, 131, 3)
    p.oval(88, 146, 10, 2, "#5a70b8"); p.oval(88, 135, 9, 10, "#8a94ac"); p.oval(87, 134, 8, 9, "#e4ecf8"); p.oval(84, 130, 3, 3, "#ffffff"); p.line([(80, 136), (96, 136)], "#5a6480", 2); p.line([(88, 137), (88, 143)], "#2a3048", 2); p.oval(88, 139, 2, 2, "#2a3048"); p.shade([(90, 126), (97, 132), (95, 144), (88, 145)], "#8a94ac", 7)
    both(p, 88, [(88, 125), (80, 118), (78, 125), (82, 128)], "#e0283a"); p.line([(86, 125), (80, 132)], "#e0283a", 2); p.line([(90, 125), (97, 131)], "#e0283a", 2); p.oval(88, 125, 2, 2, "#ff7a7a")
    for _ in range(90):
        p.dot(p.r.randrange(W), p.r.randrange(H), "#ffffff")
    return p


def despicable_me():
    p = Poster(158)
    p.sky(["#0c1040", "#2a2a7a", "#5a4aa8", "#c08ac8"], 0, 90); p.stars(80, 70)
    # a hole in the sky where the moon has been
    p.oval(28, 24, 16, 16, "#0c1040")
    for a in range(0, 360, 15):
        p.dot(round(28 + 16 * cos(a * pi / 180)), round(24 + 16 * sin(a * pi / 180)), "#fff2c0"); p.dot(round(28 + 16 * cos((a + 4) * pi / 180)), round(24 + 16 * sin((a + 4) * pi / 180)), "#fff2c0")
    # rocket of the thief
    p.line([(4, 60), (14, 48), (24, 40)], "#ffb04a", 3); p.line([(4, 60), (14, 48), (22, 42)], "#ffffff"); p.poly([(22, 44), (30, 32), (38, 27), (36, 36), (27, 47)], "#8a92a8"); p.poly([(30, 32), (38, 27), (36, 36)], "#c83a4a"); p.poly([(24, 40), (19, 40), (22, 46)], "#5a6078"); p.poly([(28, 46), (29, 51), (24, 47)], "#5a6078"); p.oval(30, 38, 2, 2, "#9ae8ff")
    # neat houses, and one that is black and crooked
    def home(x, c, roof, y=94):
        p.rect(x, y - 20, 22, 22, c); p.poly([(x - 3, y - 20), (x + 11, y - 33), (x + 25, y - 20)], roof); p.rect(x + 9, y - 10, 5, 12, "#ffffff"); p.dot(x + 13, y - 4, "#ffcf4a")
        for q in (3, 15):
            p.rect(x + q, y - 15, 5, 6, "#ffe98a"); p.rect(x + q + 2, y - 15, 1, 6, "#ffffff"); p.rect(x + q - 1, y - 9, 7, 1, "#ffffff")
        p.oval(x + 11, y - 25, 2, 2, "#ffe98a")
    home(-6, "#f0b0b8", "#c85a7a"); home(18, "#a8d8e0", "#4a8ab0"); home(80, "#f0d8a0", "#c8803a")
    k, kl = "#1c1628", "#3e3452"
    p.poly([(43, 96), (45, 62), (40, 60), (50, 44), (54, 46), (56, 34), (61, 22), (66, 36), (67, 48), (72, 46), (80, 60), (76, 62), (78, 96)], k); p.line([(61, 22), (61, 14)], k); p.line([(58, 17), (64, 17)], k); p.line([(45, 62), (76, 62)], kl); p.line([(56, 36), (56, 60)], kl); p.line([(50, 46), (43, 59)], kl); p.poly([(68, 46), (70, 32), (74, 32), (74, 48)], k)
    for x, y in ((49, 68), (69, 68), (60, 40), (59, 54)):
        p.poly([(x, y), (x + 5, y + 1), (x + 4, y + 7), (x + 1, y + 7)], "#ffb02e"); p.line([(x + 2, y), (x + 2, y + 7)], k)
    p.rect(56, 78, 10, 18, kl); p.d.chord((56, 73, 65, 83), 180, 360, fill=kl); p.oval(61, 83, 1.6, 1.6, "#ffcf4a"); p.line([(57, 78), (57, 95)], "#5e5078")
    p.sky(["#5aa85a", "#2f7a4a", "#1f5a3e"], 94, H); p.poly([(40, 96), (80, 96), (82, 108), (36, 108)], "#8a7a4a")
    for x in list(range(0, 40, 5)) + list(range(82, 100, 5)):
        p.poly([(x, 104), (x, 95), (x + 1.5, 92), (x + 3, 95), (x + 3, 104)], "#ffffff")
    p.rect(0, 97, 40, 2, "#e0e4f0"); p.rect(82, 97, 18, 2, "#e0e4f0"); p.poly([(0, 106), (100, 106), (100, 114), (0, 114)], "#8a8aa8"); p.line([(0, 106), (100, 106)], "#c4c4dc")
    # three girls in their nightclothes
    s = "#f0c09a"
    def girl(x, y, k, dress, hair, kind):
        p.oval(x, y, 7 * k, 1.6 * k, "#1a4a36"); p.rect(round(x - 3 * k), round(y - 5 * k), max(2, round(2 * k)), round(5 * k), s); p.rect(round(x + 1 * k), round(y - 5 * k), max(2, round(2 * k)), round(5 * k), s); p.poly([(x - 3 * k, y - 16 * k), (x + 3 * k, y - 16 * k), (x + 6 * k, y - 4 * k), (x - 6 * k, y - 4 * k)], dress); p.line([(x + 3 * k, y - 14 * k), (x + 8 * k, y - 18 * k)], s, 2)
        p.line([(x - 3 * k, y - 14 * k), (x - 6 * k, y - 9 * k)], s, 2); hy = y - 21 * k
        if kind == "tail":
            p.oval(x, hy, 6 * k, 6 * k, hair); curve(p, [(x - 5 * k, hy - 3 * k), (x - 9 * k, hy + 1), (x - 8 * k, hy + 6 * k)], hair, 3)
        if kind == "cap":
            p.oval(x, hy, 6 * k, 6 * k, hair); p.d.chord((x - 6.5 * k, hy - 8 * k, x + 6.5 * k, hy + 5 * k), 180, 360, fill="#f07ab8"); p.oval(x, hy - 8 * k, 2, 2, "#ffffff"); p.line([(x - 5 * k, hy), (x - 6 * k, hy + 7 * k)], hair, 2); p.line([(x + 5 * k, hy), (x + 6 * k, hy + 7 * k)], hair, 2)
        if kind == "tuft":
            p.oval(x, hy, 6 * k, 5.6 * k, hair); p.poly([(x - 1, hy - 4 * k), (x - 4 * k, hy - 11 * k), (x + 1, hy - 8 * k), (x + 4 * k, hy - 11 * k), (x + 1, hy - 4 * k)], hair); p.rect(round(x) - 1, round(hy - 6 * k), 3, 2, "#ff5a8a")
        p.oval(x + .6, hy + 1.4 * k, 4.6 * k, 4.4 * k, s); p.dot(round(x - 1 * k), round(hy + 1 * k), INK); p.dot(round(x + 3 * k), round(hy + 1 * k), INK); p.oval(x + 1 * k, hy + 3.4 * k, 1.4 * k, .8 * k, "#a83a4a")
        if kind == "tail":
            p.oval(x - 1.4 * k, hy + 1 * k, 1.8 * k, 1.8 * k, None, INK); p.oval(x + 3 * k, hy + 1 * k, 1.8 * k, 1.8 * k, None, INK)
    girl(9, 140, 1.25, "#5a8ae0", "#7a4a2a", "tail"); girl(24, 143, 1.08, "#e85a7a", "#e8c04a", "cap"); girl(38, 146, .9, "#ffd84a", "#2a1a2a", "tuft")
    # fluffy unicorn
    p.oval(47, 134, 5, 4, "#ffffff"); p.oval(51, 129, 3.4, 3, "#ffffff"); p.poly([(51, 127), (54, 127), (56, 120)], "#ffcf4a"); p.dot(52, 129, INK); p.line([(45, 137), (45, 140)], "#ffffff", 2); p.line([(50, 137), (50, 140)], "#ffffff", 2); curve(p, [(49, 126), (47, 129), (48, 132)], "#ff7ad0", 2); curve(p, [(43, 133), (40, 134), (41, 138)], "#ff7ad0", 2)
    # the thief: dark coat, long striped scarf, the moon between two fingers
    p.oval(78, 148, 22, 3, "#143a2c"); blob(p, [(60, 152), (62, 124), (67, 113), (78, 109), (92, 113), (99, 124), (102, 152)], "#22242e", "#14151d", 5); p.line([(79, 118), (79, 150)], "#5a6078"); p.line([(66, 116), (62, 128), (62, 150)], "#4a5064")
    blob(p, [(68, 104), (67, 90), (72, 81), (81, 78), (90, 82), (94, 92), (92, 104), (82, 111), (73, 110)], "#d8a07a"); p.shade([(82, 78), (95, 86), (92, 106), (82, 111)], "#a8704e", 8); p.oval(93, 96, 3, 4, "#d8a07a"); blob(p, [(72, 92), (68, 95), (59, 99), (61, 102), (71, 101)], "#d8a07a"); p.line([(61, 102), (70, 101)], "#a8704e"); p.oval(74, 92, 2.6, 2.4, "#ffffff"); p.dot(73, 92, INK); p.dot(73, 91, INK); p.line([(69, 89), (77, 87)], "#4a2e24", 2); curve(p, [(69, 105), (74, 106), (79, 103)], "#5a2a24"); p.oval(77, 83, 3, 2, "#f0c09a")
    for i in range(8):
        p.line([(66 + i * 4, 109 + abs(i - 3.5) * -.6 + 2), (67 + i * 4, 116 + abs(i - 3.5) * -.6)], ["#c8c8d4", "#4a4a5a"][i % 2], 4)
    for i in range(6):
        p.poly([(85 + i, 116 + i * 5), (93 + i, 115 + i * 5), (94 + i, 120 + i * 5), (86 + i, 121 + i * 5)], ["#c8c8d4", "#4a4a5a"][i % 2])
    tube(p, [(68, 124), (56, 126), (55, 114)], 5, 4, "#22242e"); p.oval(55, 111, 4.4, 4, INK); p.line([(53, 110), (49, 104), (50, 101)], INK, 2); p.line([(57, 110), (61, 105), (60, 101)], INK, 2)
    p.glow(55, 94, 17, "#fff6c8", .9); moon(p, 55, 95, 8, "#fff8d8", "#d8cc98")
    for x, y in ((6, 92), (32, 91)):
        blob(p, [(x - 4, y + 4), (x - 5, y - 4), (x, y - 9), (x + 4, y - 5), (x + 4, y + 4)], "#ffd92e"); p.poly([(x - 1, y - 8), (x + 2, y - 8), (x + 3, y - 12), (x + 1, y - 12)], "#6a4a1e"); p.line([(x - 5, y - 3), (x + 4, y - 3)], INK); p.oval(x, y - 3, 2.6, 2.6, "#c4ccd8"); p.oval(x, y - 3, 1.4, 1.4, "#ffffff"); p.dot(x, y - 3, INK)
    for x in range(0, 40, 5):
        p.poly([(x, 104), (x, 95), (x + 1.5, 92), (x + 3, 95), (x + 3, 104)], "#ffffff")
    return p


def wreck_it_ralph():
    p = Poster(159)
    # dim arcade with other machines
    p.sky(["#140a2e", "#2a1452", "#1a0c36"], 0, H)
    for x, c in ((-6, "#3fe0e8"), (92, "#ff5fb0")):
        p.rect(x, 40, 14, 90, "#0c0620"); p.rect(x + 2, 52, 10, 20, c); p.shade([(x + 2, 52), (x + 12, 52), (x + 12, 72), (x + 2, 72)], "#ffffff", 4); p.rect(x, 44, 14, 5, c)
    for i in range(12):
        p.oval(4 + i * 8, 144 + (i % 3) * 2, 2, 1, ["#ff5fb0", "#3fe0e8", "#ffe14a"][i % 3])
    # cabinet
    p.poly([(12, 4), (88, 4), (92, 22), (88, 26), (88, 104), (96, 126), (92, 150), (8, 150), (4, 126), (12, 104), (12, 26), (8, 22)], "#c82a3a"); p.poly([(12, 4), (15, 4), (15, 104), (8, 126), (11, 150), (8, 150), (4, 126), (12, 104), (12, 26), (8, 22)], "#ff6a5a"); p.poly([(88, 4), (85, 4), (85, 104), (92, 126), (89, 150), (92, 150), (96, 126), (88, 104), (88, 26), (92, 22)], "#7a1428")
    p.poly([(14, 7), (86, 7), (88, 22), (12, 22)], "#ffe98a"); p.shade([(14, 14), (86, 14), (88, 22), (12, 22)], "#ffb02e", 8); p.d.line([(14, 7), (86, 7), (88, 22), (12, 22), (14, 7)], fill="#5a1020")
    # marquee: hammer against fist
    p.line([(26, 19), (32, 11)], "#a8683a", 2); p.poly([(27, 9), (31, 6), (39, 12), (36, 16)], "#ffcf4a"); p.d.line([(27, 9), (31, 6), (39, 12), (36, 16), (27, 9)], fill="#b8701a"); p.poly([(50, 8), (52, 12), (57, 11), (54, 15), (57, 19), (52, 18), (50, 21), (48, 18), (43, 19), (46, 15), (43, 11), (48, 12)], "#e8303e"); p.rect(66, 9, 12, 10, "#e8b088"); 
    for x in (66, 69, 72, 75):
        p.line([(x, 9), (x, 14)], "#a86a4a")
    p.rect(64, 13, 8, 4, "#e8b088"); p.line([(64, 17), (72, 17)], "#a86a4a")
    # screen: block of flats
    p.rect(17, 27, 66, 75, INK); p.rect(19, 29, 62, 71, "#0a0a24")
    for _ in range(30):
        p.dot(20 + p.r.randrange(60), 30 + p.r.randrange(36), "#6a6ab8")
    b, bd = "#a85a34", "#6a3420"
    p.rect(27, 52, 46, 46, b)
    for y in range(52, 98, 3):
        p.rect(27, y, 46, 1, "#8a4628")
    p.rect(25, 50, 50, 3, "#e8d0a0"); p.rect(26, 74, 48, 2, "#e8d0a0")
    for j, y in enumerate((56, 65, 78, 88)):
        for i, x in enumerate((30, 39, 54, 63)):
            br = (i + j * 2) % 3 == 0
            p.rect(x, y, 7, 7, "#ffffff"); p.rect(x + 1, y + 1, 5, 5, INK if br else "#ffe14a"); p.rect(x - 1, y + 7, 9, 1, "#e8d0a0")
            if br:
                p.poly([(x + 1, y + 1), (x + 3, y + 1), (x + 1, y + 4)], "#9ae8ff"); p.poly([(x + 5, y + 5), (x + 5, y + 2), (x + 3, y + 5)], "#9ae8ff")
    p.rect(47, 86, 6, 12, "#3a8a4a"); p.dot(51, 92, "#ffcf4a"); p.rect(19, 98, 62, 2, "#3aae54"); p.oval(23, 95, 3, 4, "#2f8a44"); p.oval(77, 95, 3, 4, "#2f8a44")
    # giant with fists like boulders on the roof
    s, sd, r = "#f0b088", "#b87450", "#d8402e"
    p.rect(43, 45, 5, 6, "#5a3a2a"); p.rect(52, 45, 5, 6, "#5a3a2a"); p.poly([(39, 34), (61, 34), (59, 47), (41, 47)], r); p.poly([(43, 38), (57, 38), (58, 47), (42, 47)], "#7a5234"); p.line([(43, 34), (45, 39)], "#7a5234", 2); p.line([(57, 34), (55, 39)], "#7a5234", 2)
    p.line([(40, 36), (32, 42), (30, 47)], r, 5); p.line([(60, 36), (69, 34), (71, 30)], r, 5); p.rect(23, 44, 11, 9, s); p.rect(66, 29, 12, 10, s)
    for x in (24, 27, 30):
        p.line([(x, 49), (x, 52)], sd)
    for x in (69, 72, 75):
        p.line([(x, 29), (x, 33)], sd)
    p.rect(45, 29, 10, 8, s); p.poly([(43, 32), (42, 27), (45, 29), (46, 25), (49, 28), (52, 24), (53, 28), (58, 26), (56, 32), (54, 30), (46, 30)], "#7a3a1e"); p.dot(47, 32, INK); p.dot(52, 32, INK); p.line([(46, 31), (48, 31)], "#7a3a1e"); p.line([(51, 31), (53, 31)], "#7a3a1e"); p.rect(47, 34, 6, 2, "#ffffff")
    for x, y in ((24, 58), (20, 70), (77, 46), (78, 62), (22, 82), (76, 78)):
        p.rect(x, y, 4, 2, "#e0703e"); p.line([(x, y - 2), (x, y - 4)], "#ffd0a0")
    # tiny repair man with golden hammer
    p.rect(48, 65, 5, 6, "#3a6ad0"); p.rect(48, 61, 5, 4, s); p.rect(47, 59, 7, 2, "#3a6ad0"); p.rect(48, 71, 2, 3, "#2a3a7a"); p.rect(51, 71, 2, 3, "#2a3a7a"); p.line([(53, 66), (57, 62)], "#ffcf4a"); p.rect(55, 59, 5, 3, "#ffcf4a"); sparkle(p, 59, 59, 2); p.dot(50, 63, INK); p.dot(52, 63, INK)
    p.shade([(19, 29), (40, 29), (19, 60)], "#ffffff", 1)
    # control panel turns into a sugar race track
    p.poly([(12, 104), (88, 104), (96, 126), (4, 126)], "#3a1a5e"); p.line([(12, 104), (88, 104)], "#b07af0", 1); p.poly([(4, 126), (96, 126), (95, 130), (5, 130)], "#1f0c38")
    road = [(46, 100), (56, 100), (62, 108), (56, 116), (72, 126), (90, 138), (94, 150), (34, 150), (36, 138), (34, 124), (40, 114), (48, 108)]
    p.poly(road, "#7a4424"); p.shade(road, "#a8683a", 6); curve(p, [(46, 100), (48, 108), (40, 114), (34, 124), (36, 138), (34, 150)], "#ff9ad0", 3); curve(p, [(56, 100), (62, 108), (56, 116), (72, 126), (90, 138), (94, 150)], "#ff9ad0", 3)
    for q in range(6):
        p.line([(52 + q * 1.5, 104 + q * 8), (52 + q * 1.7, 107 + q * 8)], "#ffffff", 1 + q // 3)
    p.line([(21, 121), (21, 110)], "#c4ccd8", 2); p.oval(21, 109, 4, 4, "#ff3b4f"); p.oval(20, 108, 1.4, 1.2, "#ffffff"); p.oval(21, 121, 5, 2, INK)
    for x, y, c in ((72, 110, "#ffe14a"), (81, 112, "#3fe0e8"), (78, 119, "#5cf07a"), (87, 120, "#ff5fb0")):
        p.oval(x, y + 1, 3.4, 2.4, INK); p.oval(x, y, 3.2, 2.2, c); p.dot(x - 1, y - 1, "#ffffff")
    # kart of biscuit and sweets with its small driver
    p.oval(58, 146, 22, 3, "#4a2414"); p.poly([(38, 142), (42, 134), (74, 132), (80, 140), (78, 145), (40, 145)], "#f0c890"); p.poly([(38, 142), (42, 134), (50, 133), (48, 138), (44, 139), (43, 143)], "#ff7ac0"); p.poly([(62, 133), (74, 132), (80, 140), (72, 139), (68, 136)], "#ff7ac0"); p.rect(43, 142, 34, 2, "#ffffff"); p.line([(76, 132), (76, 124)], "#ffffff", 2); p.oval(76, 122, 4, 4, "#5ae0f0"); p.oval(76, 122, 2, 2, "#ffffff")
    for x in (46, 72):
        p.oval(x, 144, 5, 5, "#3a1a14"); p.oval(x, 144, 3.4, 3.4, "#ffffff"); p.poly([(x, 144), (x - 3, 142), (x - 1, 141)], "#ff3b5a"); p.poly([(x, 144), (x + 3, 145), (x + 1, 147)], "#ff3b5a"); p.dot(x, 144, "#ff3b5a")
    p.poly([(53, 134), (55, 127), (62, 127), (64, 134)], "#3fae9a"); p.oval(58, 121, 6, 5.6, s); p.poly([(52, 121), (52, 115), (58, 113), (65, 116), (65, 121), (60, 117), (55, 119)], "#241628"); curve(p, [(64, 116), (70, 114), (72, 120)], "#241628", 3); p.oval(66, 115, 1.4, 1.4, "#ff3b4f"); p.oval(56, 121, 1, 1.6, INK); p.oval(60, 121, 1, 1.6, INK); p.line([(55, 123), (56, 124), (60, 124), (61, 123)], "#a83a4a"); p.dot(55, 120, "#ffffff"); p.dot(59, 120, "#ffffff"); p.line([(55, 129), (48, 133)], s, 2)
    for x, y, c in ((56, 114, "#ff5fb0"), (60, 114, "#ffe14a"), (54, 117, "#5cf07a")):
        p.dot(x, y, c)
    # hero's medal, lolly trees
    p.line([(12, 130), (18, 138)], "#3a7ae0", 2); p.line([(26, 130), (20, 138)], "#e8303e", 2); p.oval(19, 142, 6, 6, "#c8861e"); p.oval(19, 142, 5, 5, "#ffcf4a"); p.poly([(19, 138), (20, 141), (23, 141), (21, 143), (22, 146), (19, 144), (16, 146), (17, 143), (15, 141), (18, 141)], "#fffbe0")
    return p


def paddington():
    p = Poster(160)
    # iron and glass roof of the terminus
    p.sky(["#8ac0e0", "#c8e0ea", "#f4e8c8"], 0, 90)
    g = "#4a5e70"
    for r in (50, 40, 30):
        p.d.arc((50 - r, 62 - r * 1.16, 50 + r, 62 + r * 1.16), 180, 360, fill=g, width=2 if r == 50 else 1)
    for a in range(190, 360, 17):
        x, y = cos(a * pi / 180), sin(a * pi / 180); p.line([(50 + 30 * x, 62 + 35 * y), (50 + 74 * x, 62 + 86 * y)], g)
    p.sky(["#c8b89a", "#a8947e"], 62, 92)
    for i in range(8):
        a = (188 + i * 23) * pi / 180; 
        p.line([(50 + 40 * cos(a), 62 + 46 * sin(a)), (50 + 50 * cos(a + .12), 62 + 58 * sin(a + .12))], "#7a8e9e")
    for x in (3, 91):
        p.rect(x, 48, 6, 58, "#3a4a5c"); p.rect(x + 1, 48, 1, 58, "#6a8094"); p.rect(x - 2, 46, 10, 3, "#ffcf4a"); p.rect(x - 1, 100, 8, 6, "#2a3646")
    # clock hanging from the roof
    p.line([(50, 2), (50, 12)], "#2a3646", 2); p.oval(50, 21, 11, 11, "#2a3646"); p.oval(50, 21, 9, 9, "#ffcf4a"); p.oval(50, 21, 8, 8, "#fffbe8"); p.line([(50, 21), (50, 15)], INK); p.line([(50, 21), (54, 23)], INK)
    for q in range(12):
        p.dot(round(50 + 7 * cos(q * pi / 6)), round(21 + 7 * sin(q * pi / 6)), INK)
    # string of flags
    for i in range(12):
        x = i * 9 - 3; y = 38 + round(4 * sin(i * pi / 11)); p.poly([(x, y), (x + 7, y), (x + 3.5, y + 6)], ["#d8303e", "#ffffff", "#2a4a9a"][i % 3])
    # green train with steam
    cloud(p, 24, 50, 7, "#ffffff", "#d8dce4"); cloud(p, 34, 44, 5, "#ffffff", "#d8dce4")
    p.rect(8, 62, 26, 30, "#2a5a3a"); p.oval(21, 74, 12, 12, "#1f4a30"); p.oval(21, 74, 10, 10, "#17241e"); p.oval(21, 74, 10, 10, None, "#ffcf4a"); p.rect(17, 54, 8, 9, "#17241e"); p.rect(15, 53, 12, 2, "#ffcf4a"); p.oval(21, 70, 3, 3, "#fffbe0"); p.rect(8, 86, 26, 4, "#d8303e"); p.oval(12, 88, 2, 2, "#c4ccd8"); p.oval(30, 88, 2, 2, "#c4ccd8")
    # platform with a red pillar box
    p.sky(["#d8c4a4", "#b89a7c", "#8a6e5e"], 92, H); p.poly([(0, 92), (36, 92), (30, 100), (0, 104)], "#5a4a4a"); p.line([(36, 92), (28, 102), (0, 106)], "#ffe98a", 2)
    p.oval(89, 107, 9, 2, "#7a6254"); p.rect(82, 72, 15, 34, "#d8283a"); p.rect(92, 72, 5, 34, "#9a1424"); p.rect(83, 72, 2, 34, "#ff7a7a"); p.d.chord((80, 62, 98, 78), 180, 360, fill="#d8283a"); p.rect(80, 70, 19, 2, "#9a1424"); p.rect(81, 103, 17, 4, "#1a1622"); p.rect(85, 76, 8, 2, INK); p.rect(85, 82, 8, 9, "#fff2dc")
    for y in (84, 86, 88):
        p.line([(86, y), (91, y)], "#a89a8a")
    for y in range(108, 150, 9):
        p.line([(0, y), (100, y)], "#a08468")
        for x in range((y // 9 % 2) * 9, 100, 18):
            p.line([(x, y), (x - 2, y + 9)], "#a08468")
    # the bear on his old suitcase
    p.oval(49, 146, 34, 4, "#5e483e")
    p.rect(24, 124, 50, 23, "#6a3a20"); p.rect(24, 124, 50, 21, "#a8683a"); p.rect(24, 124, 50, 2, "#d0905a"); p.rect(24, 134, 50, 1, "#6a3a20"); p.rect(31, 124, 4, 21, "#5a2e1a"); p.rect(63, 124, 4, 21, "#5a2e1a"); p.rect(31, 133, 4, 3, "#ffcf4a"); p.rect(63, 133, 4, 3, "#ffcf4a")
    for x, y in ((24, 124), (70, 124), (24, 141), (70, 141)):
        p.rect(x, y, 4, 4, "#5a2e1a")
    p.poly([(38, 137), (47, 136), (48, 142), (39, 143)], "#8ad0c8"); p.poly([(39, 142), (42, 138), (45, 142)], "#3a7a4a"); p.oval(56, 140, 3.4, 3, "#ffe0a0"); p.oval(56, 140, 2, 1.6, "#e8702a")
    f, fd, fl = "#8a5230", "#5e341e", "#c08a58"
    b, bd = "#2a5ab8", "#1a3a80"
    for q in (-1, 1):
        tube(p, [(49 + q * 6, 121), (49 + q * 12, 127), (49 + q * 13, 135)], 5, 4, f); p.oval(49 + q * 14, 138, 5, 3.4, fd); p.line([(49 + q * 17, 138), (49 + q * 18, 139)], fl)
    blob(p, [(38, 96), (49, 92), (60, 96), (66, 112), (67, 126), (49, 129), (31, 126), (32, 112)], b); p.shade(smooth([(54, 94), (60, 96), (66, 112), (67, 126), (56, 128)]), bd, 8); p.line([(49, 96), (49, 128)], bd)
    for y in (104, 112, 120):
        p.line([(45, y), (53, y)], "#fff2dc"); p.rect(43, y - 1, 3, 3, "#c89a5a"); p.rect(53, y - 1, 3, 3, "#c89a5a")
    p.rect(35, 116, 7, 6, bd); p.rect(57, 116, 7, 6, bd)
    tube(p, [(37, 100), (28, 110), (33, 118)], 5, 4, b); p.oval(35, 120, 3.4, 3.4, f); tube(p, [(61, 100), (72, 104), (76, 95)], 5, 4, b); p.oval(76, 91, 4, 4, f)
    # head in a red felt hat
    p.oval(49, 82, 15, 13, f); p.oval(37, 73, 4, 4, f); p.oval(61, 73, 4, 4, f); p.oval(37, 73, 2, 2, fl); p.oval(61, 73, 2, 2, fl); p.shade([(49, 70), (64, 74), (64, 90), (50, 95)], fd, 4)
    for q in (-1, 1):
        p.line([(49 + q * 14, 86), (49 + q * 17, 88)], f); p.line([(49 + q * 12, 90), (49 + q * 15, 93)], f)
    p.oval(49, 87, 9, 7, fl); p.oval(49, 83, 3.4, 2.4, INK); p.dot(48, 82, "#8a8a9c"); p.line([(49, 85), (49, 88)], fd); curve(p, [(44, 88), (49, 91), (54, 88)], fd)
    for x in (42, 56):
        p.oval(x, 78, 1.8, 2.2, INK); p.dot(x, 77, "#ffffff"); p.line([(x - 2, 74), (x + 2, 74)], fd)
    p.oval(49, 71, 20, 4, "#a81a28"); blob(p, [(37, 70), (39, 60), (46, 56), (50, 59), (55, 55), (61, 61), (62, 71)], "#d8283a", "#a81a28", 4); p.oval(49, 70, 19, 2.6, "#d8283a"); p.line([(38, 67), (61, 67)], "#7a101e", 2)
    # label, sandwich, jar, umbrella and pigeon
    p.line([(44, 95), (41, 103)], "#fff2dc"); p.poly([(36, 102), (44, 101), (45, 107), (37, 108)], "#f8e4b0"); p.line([(39, 104), (43, 104)], "#a8805a"); p.line([(39, 106), (42, 106)], "#a8805a")
    p.poly([(70, 88), (82, 88), (77, 79)], "#fff6dc"); p.line([(70, 88), (82, 88)], "#c88a4a", 1); p.line([(71, 86), (81, 86)], "#ff8a1e", 1); p.oval(73, 83, 1.4, 1.4, "#c8b89a")
    p.rect(78, 129, 14, 17, "#ff9a1e"); p.rect(80, 131, 3, 13, "#ffc85a"); p.rect(77, 126, 16, 4, "#fff2dc"); p.rect(77, 126, 16, 1, "#d8303e"); p.rect(80, 135, 10, 7, "#fffbe8"); p.oval(85, 138, 2.4, 2.4, "#ff8a1e"); p.dot(87, 135, "#3a8a44"); p.poly([(88, 133), (92, 131), (92, 140), (89, 143)], "#d87a10")
    p.oval(12, 138, 6, 4, "#8a92aa"); p.oval(17, 133, 2.6, 2.6, "#5a6a80"); p.poly([(19, 133), (22, 134), (19, 135)], "#ffb02e"); p.dot(18, 132, "#ffffff"); p.poly([(8, 136), (1, 139), (8, 141)], "#6a728a"); p.line([(11, 142), (11, 146)], "#e8707a"); p.line([(14, 142), (14, 146)], "#e8707a"); p.dot(15, 136, "#5cc8a0"); p.dot(16, 136, "#b07ad0")
    p.oval(20, 147, 1, 1, "#ffc85a"); p.oval(24, 148, 1, .8, "#ffc85a")
    return p


PACK = [("snow-white", snow_white), ("dumbo", dumbo), ("cinderella", cinderella), ("alice-in-wonderland", alice), ("peter-pan", peter_pan), ("lady-and-the-tramp", lady_tramp), ("the-aristocats", aristocats),
        ("robin-hood", robin_hood), ("the-fox-and-the-hound", fox_hound), ("the-last-unicorn", last_unicorn), ("my-neighbor-totoro", totoro), ("tarzan", tarzan), ("the-grinch", grinch),
        ("spirited-away", spirited_away), ("lilo-and-stitch", lilo), ("the-incredibles", incredibles), ("the-polar-express", polar_express), ("despicable-me", despicable_me), ("wreck-it-ralph", wreck_it_ralph), ("paddington", paddington)]
