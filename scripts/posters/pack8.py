"""Classics and comedies, 1939 to 2017."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *

SKIN = "#f0c09a"


def figure(p, x, y, k, coat, trousers, hair, skin=SKIN, la=(-11, -17), ra=(11, -17), dress=False, shade=None, shoes=INK, back=False, face=True, sleeve=None):
    """Person with a face: feet at y, about 46 * k high; la and ra are the hands, seen from the feet."""
    arm = max(2, round(4 * k))
    sleeve = sleeve or coat
    if dress:
        for s in (-3, 3):
            p.line([(x + s * k, y - 14 * k), (x + s * k, y - 2)], skin, max(2, round(2.6 * k))); p.rect(round(x + s * k - 1.5 * k), round(y) - 2, max(3, round(4 * k)), 2, shoes)
    else:
        p.poly([(x - 6 * k, y - 20 * k), (x + 6 * k, y - 20 * k), (x + 6 * k, y - 2), (x + 1, y - 2), (x, y - 14 * k), (x - 1, y - 2), (x - 6 * k, y - 2)], trousers)
        for s in (-1, 1):
            p.rect(round(x + s * 3.8 * k - 3 * k), round(y) - 2, max(3, round(6 * k)), 3, shoes)
    for side, (hx, hy) in ((-1, la), (1, ra)):
        sx, sy = x + side * 6 * k, y - 32 * k
        hx, hy = x + hx * k, y + hy * k
        ex, ey = (sx + hx) / 2 + side * 2 * k, (sy + hy) / 2 + 2 * k
        p.line([(sx, sy), (ex, ey), (hx, hy)], sleeve, arm); p.oval(hx, hy, 1.7 * k, 1.7 * k, skin)
    if dress:
        p.poly([(x - 6 * k, y - 35 * k), (x + 6 * k, y - 35 * k), (x + 5 * k, y - 24 * k), (x + 10 * k, y - 10 * k), (x - 10 * k, y - 10 * k), (x - 5 * k, y - 24 * k)], coat)
        if shade:
            p.poly([(x + 2 * k, y - 34 * k), (x + 6 * k, y - 35 * k), (x + 5 * k, y - 24 * k), (x + 10 * k, y - 10 * k), (x + 4 * k, y - 10 * k)], shade)
    else:
        p.poly([(x - 7 * k, y - 35 * k), (x + 7 * k, y - 35 * k), (x + 7 * k, y - 17 * k), (x - 7 * k, y - 17 * k)], coat)
        if shade:
            p.poly([(x + 3 * k, y - 35 * k), (x + 7 * k, y - 35 * k), (x + 7 * k, y - 17 * k), (x + 4 * k, y - 17 * k)], shade)
    p.rect(round(x - 1.5 * k), round(y - 37 * k), max(2, round(3 * k)), round(3 * k), skin)
    head(p, x, y - 41 * k, k, skin, hair, back, face)


def head(p, x, y, k, skin, hair, back=False, face=True):
    if back:
        p.oval(x, y, 5 * k, 6 * k, hair)
        return
    if hair:
        p.oval(x, y - 1.5 * k, 5.4 * k, 6 * k, hair)
    p.oval(x, y + .6 * k, 4.4 * k, 5 * k, skin)
    if hair:
        p.poly([(x - 5 * k, y - 1.5 * k), (x - 4 * k, y - 6 * k), (x + 4 * k, y - 6 * k), (x + 5 * k, y - 1.5 * k), (x + 1 * k, y - 3.4 * k)], hair)
    if face:
        for s in (-1, 1):
            p.dot(round(x + s * 2 * k), round(y + .4 * k), INK)
        my = round(y + 3.4 * k)
        p.line([(round(x) - 1, my), (round(x) + 1, my)], "#a8483a"); p.dot(round(x) - 2, my - 1, "#a8483a"); p.dot(round(x) + 2, my - 1, "#a8483a")


def note(p, x, y, c):
    p.oval(x, y, 2, 1.5, c); p.line([(x + 2, y), (x + 2, y - 8), (x + 5, y - 6)], c)


def brick_wall(p, x, y, w, h, c, joint, bw=7, bh=4):
    p.rect(x, y, w, h, c)
    for j, yy in enumerate(range(y, y + h, bh)):
        p.line([(x, yy), (x + w - 1, yy)], joint)
        for xx in range(x + (j % 2) * (bw // 2), x + w, bw):
            p.line([(xx, yy), (xx, min(y + h - 1, yy + bh - 1))], joint)


def oz():
    p = Poster(141)
    p.sky(["#1a3a4a", "#2f7a7a", "#8ad8a8", "#fff2b0"], 0, 76)
    for i, c in enumerate(["#ff5a5a", "#ffa03a", "#ffe14a", "#5cd85a", "#4ab8f0", "#a87ae0"]):  # over the rainbow
        p.d.arc((4 + i * 2, 10 + i * 2, 112 - i * 2, 118 - i * 2), 180, 360, fill=c, width=2)
    # whirlwind carrying the farmhouse
    for y in range(0, 74):
        w = 21 * (1 - y / 78) ** 1.2 + 2; x = 21 + 5 * sin(y / 11) - y * .06
        p.line([(x - w, y), (x + w, y)], "#4a4a62"); p.line([(x - w, y), (x - w * .35, y)], "#6e6e88")
        if y % 5 < 2:
            p.line([(x - w * .8, y), (x + w * .5, y + 1)], "#9a9ab0")
    p.poly([(12, 18), (28, 13), (32, 26), (16, 31)], "#e8d8b8"); p.poly([(28, 13), (35, 14), (38, 25), (32, 26)], "#b89a78"); p.poly([(9, 19), (17, 6), (31, 12)], "#a8402e"); p.poly([(17, 6), (25, 4), (38, 14), (31, 12)], "#7a2a22"); p.poly([(20, 21), (24, 20), (26, 27), (22, 28)], "#5a3424"); p.rect(27, 17, 2, 4, "#5ac8f0"); p.line([(5, 38), (11, 36)], "#8a5a34", 2); p.line([(33, 41), (38, 44)], "#8a5a34", 2)
    # emerald city
    p.glow(64, 58, 32, "#d8ffb0", .8)
    for x, y, w in ((46, 56, 5), (52, 44, 6), (59, 32, 9), (69, 42, 6), (76, 52, 6), (83, 60, 4)):
        p.rect(x, y, w, 78 - y, "#2fc87a"); p.rect(x, y, max(1, w // 3), 78 - y, "#a8ffcc"); p.rect(x + w - 1, y, 1, 78 - y, "#148a56"); p.d.chord((x, y - w / 2, x + w - 1, y + w / 2), 180, 360, fill="#6af0a8"); p.line([(x + w / 2, y - w / 2), (x + w / 2, y - w)], "#eafff0")
    sparkle(p, 63, 26, 3, "#ffffff"); sparkle(p, 55, 41, 2, "#ffffff")
    # hills full of poppies
    p.oval(10, 100, 52, 30, "#3f9a4a"); p.oval(92, 102, 46, 30, "#2f8a44"); p.rect(0, 96, W, 54, "#2f8a44"); p.shade([(0, 84), (34, 74), (50, 100), (0, 150)], "#5cb84e", 5)
    p.poly([(62, 76), (67, 76), (60, 86), (78, 100), (86, 150), (14, 150), (34, 106), (52, 88)], "#e8b01e")
    m = p.im.copy()
    for i, y in enumerate((79, 82, 86, 91, 97, 104, 112, 121, 131, 142)):  # yellow bricks
        nxt = (82, 86, 91, 97, 104, 112, 121, 131, 142, 150)[i]
        for x in range(0, W):
            if m.getpixel((x, y)) == (232, 176, 30):
                p.dot(x, y, "#a8701a")
            for yy in range(y + 1, nxt):
                if m.getpixel((x, yy)) == (232, 176, 30):
                    p.dot(x, yy, "#a8701a" if (x + i * 4) % (4 + i) == 0 else ("#ffe45a" if (x * 7 // (4 + i) + i) % 3 else "#ffd02e"))
    # lion, girl with basket and dog, scarecrow, tin man, arm in arm
    y = 134
    figure(p, 22, y, .82, "#c88a3a", "#c88a3a", "#8a4a1e", "#e8b060", shoes="#8a4a1e")
    p.oval(22, y - 33, 9, 9, "#8a4a1e"); p.oval(22, y - 33, 5.5, 6, "#e8b060"); p.oval(22, y - 30, 3, 2, "#fff0d0"); p.rect(21, y - 32, 3, 2, INK); p.dot(20, y - 35, INK); p.dot(25, y - 35, INK); p.oval(15, y - 41, 2, 2, "#c88a3a"); p.oval(30, y - 41, 2, 2, "#c88a3a"); p.oval(22, y - 20, 3, 6, "#f0cc88"); p.line([(16, y - 14), (9, y - 10), (6, y - 18)], "#c88a3a", 2); p.oval(6, y - 19, 2, 2, "#8a4a1e")
    figure(p, 63, y, .84, "#5a7a3a", "#8a6a3a", None, "#f0d8a0", la=(-9, -20), ra=(9, -20), shoes="#4a3424")
    p.oval(63, y - 34, 5, 5, "#f0d8a0"); p.dot(61, y - 35, INK); p.dot(65, y - 35, INK); p.poly([(62, y - 33), (64, y - 33), (63, y - 31)], "#c8602e"); p.line([(60, y - 30), (66, y - 30)], INK); p.oval(63, y - 38, 8, 2, "#2a2a34"); p.poly([(58, y - 38), (64, y - 50), (68, y - 38)], "#2a2a34")
    for x1, y1 in ((52, 116), (74, 116), (57, 131), (70, 131), (60, 106), (66, 106)):
        p.line([(x1 - 2, y1 + 2), (x1, y1 - 1)], "#ffe06a"); p.line([(x1 + 2, y1 + 2), (x1, y1 - 1)], "#ffe06a")
    p.rect(58, y - 19, 11, 2, "#c8a05a")
    figure(p, 83, y, .84, "#b8c4d4", "#a0acc0", None, "#d8e0ec", shoes="#7a88a0", shade="#8492aa")
    p.oval(83, y - 34, 5, 5, "#d8e0ec"); p.dot(81, y - 35, INK); p.dot(85, y - 35, INK); p.line([(81, y - 31), (85, y - 31)], "#5a6a84"); p.poly([(78, y - 38), (83, y - 49), (88, y - 38)], "#a0acc0"); p.line([(80, y - 40), (83, y - 47)], "#ffffff"); p.poly([(80, y - 25), (82, y - 26), (83, y - 25), (84, y - 26), (86, y - 25), (83, y - 21)], "#ff3b4f"); p.line([(93, y - 33), (93, y - 4)], "#8a5a34", 2); p.poly([(92, y - 33), (99, y - 37), (99, y - 24), (92, y - 27)], "#e8f0f8"); p.rect(98, y - 36, 1, 12, "#8492aa")
    figure(p, 43, y + 2, .84, "#4a90e0", "#4a90e0", "#8a4a24", dress=True, shade="#2f6ab8", shoes="#ff1f3a", sleeve="#ffffff", la=(-10, -20), ra=(9, -18))
    for s in (-1, 1):
        p.line([(43 + s * 5, y - 32), (43 + s * 6, y - 23)], "#8a4a24", 3); p.rect(43 + s * 6 - 1, y - 24, 3, 2, "#5ac8ff")
    p.rect(39, y - 27, 2, 8, "#ffffff"); p.rect(45, y - 27, 2, 8, "#ffffff"); p.line([(36, y - 9), (50, y - 9)], "#ffffff"); p.line([(37, y - 13), (49, y - 13)], "#8ac0ff")
    p.oval(35, y - 10, 5, 4, "#a8683a"); p.d.arc((30, y - 20, 40, y - 6), 180, 360, fill="#8a4a24"); p.oval(34, y - 15, 3, 3, "#4a4048"); p.poly([(31, y - 16), (31, y - 21), (34, y - 17)], "#2a2024"); p.poly([(35, y - 17), (38, y - 21), (37, y - 15)], "#2a2024"); p.dot(33, y - 15, "#ffffff")
    for _ in range(26):
        x, yy = p.r.randrange(W), p.r.randrange(98, 150)
        if m.getpixel((x, yy)) != (232, 176, 30) and (yy > 136 or x < 12 or x > 94):
            p.oval(x, yy, 1.4, 1, "#ff3b3f"); p.dot(x, yy, "#3a0f1a")
    for x, yy, r in ((5, 143, 4), (14, 147, 3), (93, 144, 4), (84, 148, 3), (97, 134, 2)):
        p.oval(x, yy, r, r * .8, "#ff3b3f"); p.oval(x, yy - 1, r * .6, r * .4, "#ff8a6a"); p.oval(x, yy, 1, 1, "#3a0f1a")
    return p


def rain():
    p = Poster(142)
    p.sky(["#0c1638", "#1c3468", "#2f5a8a"], 0, 112)
    # shops along the street
    p.rect(0, 18, 34, 88, "#5a3a5e"); p.rect(0, 14, 36, 5, "#7a5480"); brick_wall(p, 62, 10, 38, 96, "#6a3a44", "#4e2a38"); p.rect(60, 6, 40, 5, "#8a5058")
    for x, y in ((5, 25), (19, 25), (69, 18), (84, 18)):
        p.rect(x, y, 10, 17, "#2a1f3e"); p.rect(x + 1, y + 1, 8, 15, "#ffd87a"); p.rect(x + 5, y + 1, 1, 15, "#2a1f3e"); p.rect(x + 1, y + 8, 8, 1, "#2a1f3e"); p.rect(x - 1, y + 17, 12, 2, "#a87898")
    p.rect(2, 62, 30, 42, "#2a1f3e"); p.rect(4, 64, 26, 32, "#ffe8a8"); p.poly([(0, 54), (34, 54), (37, 64), (-3, 64)], "#d8303e")
    for x in range(1, 34, 8):
        p.poly([(x, 54), (x + 4, 54), (x + 4, 64), (x, 64)], "#fff2dc")
    # hats in the milliner's window
    for x, y, c in ((10, 78, "#e85a8a"), (23, 74, "#4aa8b8")):
        p.oval(x, y, 6, 2, c); p.d.chord((x - 4, y - 7, x + 4, y + 5), 180, 360, fill=c); p.rect(x, y + 2, 1, 14, "#8a5a34"); p.rect(x - 4, y - 2, 9, 1, "#ffffff")
    # cinema with light bulbs, reel instead of lettering
    p.rect(64, 48, 36, 16, "#c8203a"); p.rect(66, 50, 34, 12, "#fff6dc")
    for x in range(65, 100, 4):
        p.rect(x, 48, 2, 2, "#ffe14a"); p.rect(x, 62, 2, 2, "#ffe14a")
    for x in (74, 90):
        p.oval(x, 56, 5, 5, "#3a3a4e")
        for a in range(0, 360, 72):
            p.oval(x + 3 * cos(a * pi / 180), 56 + 3 * sin(a * pi / 180), .9, .9, "#fff6dc")
    p.line([(74, 61), (90, 61)], "#3a3a4e"); p.rect(68, 68, 30, 38, "#2a1626"); p.rect(70, 70, 12, 36, "#c88a4a"); p.rect(84, 70, 12, 36, "#c88a4a"); p.rect(71, 72, 10, 22, "#ffd87a"); p.rect(85, 72, 10, 22, "#ffd87a")
    # wet street with reflections
    p.rect(0, 106, W, 6, "#8a90a8"); p.rect(0, 106, W, 1, "#c8d0e0"); p.sky(["#2a3a62", "#1a2648"], 112, H)
    p.shade([(4, 112), (30, 112), (34, 150), (0, 150)], "#d8a85a", 4); p.shade([(66, 112), (98, 112), (100, 150), (60, 150)], "#c86a5a", 4); p.shade([(40, 112), (56, 112), (64, 150), (34, 150)], "#ffe9a0", 6)
    for x, y, r in ((22, 140, 15), (74, 132, 14), (52, 146, 10)):
        p.oval(x, y, r, r * .25, "#5a86b8"); p.oval(x, y, r * .6, r * .13, "#a8d4f0"); p.d.arc((x - r - 3, y - r * .4, x + r + 3, y + r * .4), 20, 200, fill="#8ab8e0")
    # lamp post
    p.glow(56, 24, 34, "#fff2a0", .95); p.rect(54, 34, 4, 78, "#141226"); p.rect(54, 34, 1, 78, "#5a5a80"); p.rect(50, 108, 12, 6, "#141226"); p.rect(52, 100, 8, 4, "#141226"); p.rect(52, 34, 8, 3, "#141226"); p.poly([(50, 14), (62, 14), (60, 33), (52, 33)], "#fffbe0"); p.poly([(48, 14), (64, 14), (56, 7)], "#141226"); p.line([(50, 14), (52, 33)], "#141226"); p.line([(62, 14), (60, 33)], "#141226"); p.rect(55, 4, 2, 4, "#141226")
    # man leaning out from the post, one arm wide, closed umbrella in hand
    g, gd = "#7a86a0", "#56607e"
    p.line([(50, 88), (52, 98), (55, 105)], gd, 6); p.line([(48, 86), (40, 95), (46, 105)], g, 6); p.poly([(52, 104), (60, 104), (61, 108), (52, 108)], "#6a3a24"); p.poly([(42, 104), (49, 103), (51, 107), (42, 108)], "#6a3a24")
    p.poly([(36, 58), (48, 55), (54, 86), (44, 90)], g); p.poly([(43, 56), (48, 55), (54, 86), (49, 88)], gd); p.poly([(37, 58), (43, 56), (42, 66)], "#ffffff"); p.line([(40, 58), (42, 65)], "#2a4a8a", 2)
    p.line([(46, 60), (54, 66), (57, 58)], gd, 5); p.oval(57, 57, 2.4, 2.4, SKIN)
    p.line([(38, 61), (26, 58), (16, 50)], g, 5); p.oval(14, 48, 2.4, 2.4, SKIN)
    p.oval(37, 47, 7, 7.5, SKIN); p.poly([(42, 42), (45, 47), (42, 52)], "#3a2418"); p.oval(35, 40, 9, 2.4, "#4a5068"); p.poly([(28, 39), (30, 32), (38, 30), (43, 37)], "#6a7290"); p.line([(29, 38), (43, 37)], "#2a2a44", 2); p.dot(33, 46, INK); p.dot(38, 46, INK); p.rect(32, 50, 6, 2, "#8a2a2a"); p.rect(33, 50, 4, 1, "#ffffff"); p.dot(31, 49, "#c88a6a"); p.dot(38, 49, "#c88a6a"); p.dot(35, 48, "#c88a6a")
    p.line([(14, 47), (6, 28)], "#141226", 2); p.poly([(14, 47), (1, 31), (1, 24), (9, 26)], "#a8283e"); p.line([(12, 44), (3, 26)], "#ff6a7a"); p.line([(3, 26), (1, 20)], "#c4ccd8"); p.d.arc((12, 48, 18, 54), 0, 180, fill="#8a5a34")
    # splashes, notes, rain
    for x, y in ((38, 109), (66, 110), (56, 120)):
        for a in (-150, -120, -60, -30):
            p.dot(round(x + 7 * cos(a * pi / 180)), round(y + 6 * sin(a * pi / 180)), "#ffffff"); p.dot(round(x + 4 * cos(a * pi / 180)), round(y + 3 * sin(a * pi / 180)), "#a8d4f0")
    for _ in range(95):
        x, y = p.r.randrange(W), p.r.randrange(H)
        if not (28 < x < 46 and 26 < y < 56):
            p.line([(x, y), (x - 1, y + 4)], p.r.choice(["#8ab8e8", "#6a94c8", "#c8e4ff"]))
    # microphone of the first sound films
    p.rect(83, 128, 2, 18, "#c4ccd8"); p.oval(84, 147, 9, 2, "#8a92a4"); p.oval(84, 121, 9, 9, "#8a92a4"); p.oval(84, 121, 7, 7, "#ffcf4a"); p.oval(84, 121, 5, 5, "#5a4a3a")
    for i in range(-4, 5, 2):
        p.line([(80, 121 + i), (88, 121 + i)], "#ffcf4a")
    note(p, 20, 122, "#ffe14a"); note(p, 8, 128, "#ffffff"); note(p, 69, 146, "#ff9ac0")
    return p


def some_like_it_hot():
    p = Poster(143)
    p.sky(["#ff8a5a", "#ffc07a", "#fff0b8"], 0, 62); p.oval(50, 40, 17, 17, "#fff8dc")
    # grand wooden seaside hotel
    p.rect(58, 32, 42, 32, "#ffffff"); p.poly([(56, 32), (100, 32), (100, 24), (62, 24)], "#d8503a"); p.poly([(64, 26), (71, 8), (78, 26)], "#d8503a"); p.rect(67, 24, 9, 40, "#f4e4d0"); p.line([(71, 8), (71, 2)], "#a8402e"); p.poly([(72, 2), (78, 4), (72, 6)], "#3a7ac8")
    for y in (36, 46):
        for x in range(60, 100, 7):
            p.rect(x, y, 4, 6, "#7ab0c8"); p.rect(x, y, 4, 1, "#d8503a")
        p.line([(58, y + 8), (100, y + 8)], "#c8a890")
    # sea with a yacht
    p.sky(["#4ac8d0", "#1f94b8"], 62, 84); ripples(p, 64, 82, "#b8f4f0", 22)
    p.poly([(4, 66), (42, 64), (46, 61), (40, 73), (10, 73)], "#ffffff"); p.line([(10, 73), (40, 73)], "#c83a3e"); p.rect(14, 59, 20, 6, "#e8c89a"); p.rect(16, 61, 3, 2, "#3a5a8a"); p.rect(22, 61, 3, 2, "#3a5a8a"); p.rect(28, 61, 3, 2, "#3a5a8a"); p.rect(23, 52, 5, 7, "#ffcf4a"); p.rect(23, 52, 5, 2, INK); p.line([(8, 66), (8, 48)], "#8a5a34"); p.line([(38, 64), (38, 48)], "#8a5a34"); p.line([(8, 48), (23, 50), (38, 48)], "#ffffff")
    for i, c in enumerate(("#e03a4a", "#ffe14a", "#3a7ac8", "#e03a4a", "#3fae5a")):
        p.poly([(10 + i * 5, 49), (13 + i * 5, 49), (11.5 + i * 5, 52)], c)
    p.rect(23, 52, 5, 3, "#ffcf4a")
    p.sky(["#ffe4a8", "#e8b870"], 84, H); p.line([(0, 84), (100, 84)], "#ffffff")
    palm(p, 7, 92, 62, "#7a4a30", "#2f8a4a", 5, "#6ac85a"); palm(p, 95, 94, 50, "#7a4a30", "#2f8a4a", -4, "#6ac85a")
    # two musicians in disguise: cloche hats, pearls, stubble, big shoes
    def lady(x, y, c, d, hat, h):
        for s in (-4, 4):
            p.line([(x + s, y - 20), (x + s, y - 4)], "#e8b898", 5); p.dot(x + s - 1, y - 14, "#a87a5a"); p.dot(x + s + 1, y - 10, "#a87a5a"); p.dot(x + s, y - 7, "#a87a5a"); p.poly([(x + s - 4, y - 4), (x + s + 3, y - 4), (x + s + 4, y), (x + s - 5, y)], hat)
        p.poly([(x - 11, y - 52), (x + 11, y - 52), (x + 10, y - 32), (x + 12, y - 17), (x - 12, y - 17), (x - 10, y - 32)], c); p.poly([(x + 5, y - 52), (x + 11, y - 52), (x + 10, y - 32), (x + 12, y - 17), (x + 6, y - 17)], d); p.rect(x - 11, y - 31, 22, 3, hat)
        for i in range(x - 12, x + 12, 3):
            p.line([(i, y - 17), (i, y - 14)], c)
        p.poly([(x - 4, y - 53), (x + 4, y - 53), (x, y - 46)], SKIN)
        for i in range(-5, 6, 2):
            p.dot(x + i, y - 47 + round(3 - i * i / 9), "#ffffff")
        p.rect(x - 2, y - 56, 5, 4, SKIN); p.oval(x, y - 62, 8, 9, h); p.oval(x, y - 60, 6, 8, SKIN); p.shade([(x - 6, y - 58), (x + 6, y - 58), (x + 4, y - 52), (x - 4, y - 52)], "#a88a80", 7)
        p.d.chord((x - 9, y - 75, x + 9, y - 54), 180, 360, fill=hat); p.rect(x - 10, y - 65, 20, 2, c); p.oval(x + 7, y - 66, 3, 3, "#fff2dc"); p.dot(x + 7, y - 66, "#ffcf4a")
        for s in (-3, 3):
            p.rect(x + s - 1, y - 62, 3, 1, "#3a7ac8" if hat != "#5a2a6a" else "#2a7a5a"); p.dot(x + s, y - 61, INK); p.oval(x + s * 1.4, y - 57, 1.2, 1, "#ff8a8a")
        p.rect(x - 1, y - 55, 3, 2, "#e01f3a"); p.rect(x - 9, y - 58, 2, 3, "#ffe14a"); p.rect(x + 8, y - 58, 2, 3, "#ffe14a")
    lady(29, 146, "#3aa8a0", "#24807e", "#5a2a6a", "#a8602e"); lady(66, 144, "#e8587a", "#b83a5e", "#2a2a4e", "#f0d070")
    # saxophone
    p.line([(33, 100), (39, 106), (40, 124), (36, 131), (28, 129), (25, 122)], "#b8801a", 5); p.line([(33, 100), (39, 106), (40, 124), (36, 131), (28, 129), (25, 122)], "#ffcf4a", 3); p.poly([(29, 128), (24, 128), (18, 116), (29, 115)], "#ffcf4a"); p.oval(23.5, 115, 6, 2, "#a8701a"); p.line([(33, 100), (30, 93)], INK, 2)
    for y in (109, 114, 119):
        p.rect(39, y, 3, 2, "#fff2b0")
    p.line([(19, 97), (20, 110), (35, 112)], "#3aa8a0", 5); p.oval(37, 112, 2.4, 2.4, SKIN); p.line([(39, 97), (47, 112), (42, 122)], "#24807e", 5); p.oval(41, 122, 2.4, 2.4, SKIN)
    # double bass
    b, bd = "#b8602a", "#7a3418"
    p.oval(86, 108, 9, 10, bd); p.oval(86, 129, 12, 14, bd); p.oval(86, 108, 8, 9, b); p.oval(86, 129, 11, 13, b); p.rect(79, 114, 15, 6, b); p.oval(82, 124, 6, 9, "#d8803a"); p.rect(84, 72, 4, 42, "#2a1820"); p.oval(86, 71, 3, 4, bd); p.rect(82, 70, 9, 1, "#ffcf4a"); p.line([(85, 76), (85, 134)], "#ffe8c0"); p.line([(87, 76), (87, 134)], "#ffe8c0"); p.rect(82, 126, 9, 2, "#ffe0a0"); p.poly([(84, 132), (89, 132), (88, 139), (85, 139)], "#2a1820"); p.line([(80, 120), (79, 126), (81, 130)], INK); p.line([(92, 120), (93, 126), (91, 130)], INK); p.rect(86, 142, 1, 6, "#c4ccd8")
    p.line([(76, 95), (82, 100), (86, 90)], "#b83a5e", 5); p.oval(86, 88, 2.6, 2.6, SKIN); p.line([(56, 95), (55, 110), (72, 118), (80, 117)], "#e8587a", 5); p.oval(81, 117, 2.4, 2.4, SKIN)
    # ukulele and champagne in the sand
    p.oval(9, 141, 6, 5, "#e8a04a"); p.oval(16, 138, 4, 4, "#e8a04a"); p.oval(13, 140, 1.8, 1.8, "#5a2a18"); p.line([(18, 137), (28, 130)], "#7a3a1e", 2)
    p.poly([(46, 150), (45, 140), (54, 140), (53, 150)], "#c4ccd8"); p.poly([(48, 141), (47, 135), (49, 128), (51, 128), (53, 135), (52, 141)], "#2f7a4a"); p.rect(48, 126, 4, 4, "#ffcf4a")
    note(p, 48, 82, "#a8302e"); note(p, 46, 62, "#a8302e")
    return p


def silver_lake():
    p = Poster(144)
    p.sky(["#3a9ae0", "#a8dcf4", "#fff2d0"], 0, 60); cloud(p, 22, 14, 11, "#ffffff", "#c8e4f4"); cloud(p, 80, 8, 9, "#ffffff", "#c8e4f4")
    # karst walls with waterfalls and pines
    r, rd, rl = "#c8b8a0", "#94846e", "#ece0c8"
    p.poly([(0, 78), (0, 22), (8, 16), (18, 24), (26, 22), (36, 38), (44, 44), (52, 78)], r); p.poly([(100, 84), (100, 14), (90, 20), (82, 18), (74, 34), (64, 40), (56, 78)], r)
    for pts in ([(18, 24), (22, 40), (18, 56), (24, 78), (34, 78), (30, 52), (26, 22)], [(74, 34), (78, 50), (74, 78), (84, 78), (86, 48), (82, 18)], [(94, 18), (92, 44), (96, 80), (100, 80), (100, 14)], [(44, 44), (42, 60), (46, 78), (52, 78)]):
        p.poly(pts, rd)
    for x, y in ((4, 30), (10, 44), (6, 60), (30, 42), (68, 48), (90, 36), (88, 62), (62, 62)):
        p.line([(x, y), (x + 5, y - 2)], rl); p.line([(x + 1, y + 6), (x + 4, y + 5)], rd)
    for x, y0, w in ((11, 34, 4), (38, 46, 5), (66, 44, 6), (87, 40, 3)):
        p.rect(x, y0, w, 80 - y0, "#c8f0f8"); p.rect(x + 1, y0, 1, 80 - y0, "#ffffff"); p.rect(x + w - 1, y0 + 4, 1, 76 - y0, "#7ad0e4"); p.oval(x + w / 2, 80, w * 1.4, 3, "#ffffff")
    for x, y, h in ((3, 22, 13), (21, 24, 14), (30, 30, 12), (76, 32, 13), (84, 19, 14), (96, 16, 13), (50, 80, 18), (56, 79, 14)):
        pine(p, x, y, h, "#1f5a44"); p.line([(x - 1, y - 2), (x - 1, y)], "#1f5a44"); p.line([(x + 1, y - 2), (x + 1, y)], "#1f5a44"); p.line([(x, y - h + 1), (x - 2, y - h // 2)], "#3f8a5a")
    p.sky(["#3adcd0", "#14a8b8", "#0c6a94", "#0a3a62"], 80, H)
    ripples(p, 84, 112, "#b8fff0", 24)
    # canoe with the two friends
    p.oval(48, 110, 36, 3, "#0f7a94")
    c, h = "#f0dcb0", "#0f0c14"
    # chief in light buckskin with a silver-studded rifle
    p.poly([(24, 104), (27, 82), (41, 82), (43, 104)], c); p.poly([(36, 82), (41, 82), (43, 104), (37, 104)], "#c8a878"); p.poly([(27, 74), (41, 74), (43, 92), (38, 88), (30, 88), (25, 92)], h); p.oval(34, 74, 6, 7, "#b8744a"); p.d.chord((27, 64, 41, 80), 180, 360, fill=h); p.rect(28, 70, 13, 2, "#e03a3a"); p.rect(31, 70, 2, 2, "#ffe14a"); p.rect(36, 70, 2, 2, "#4ac8f0"); p.dot(32, 74, INK); p.dot(37, 74, INK); p.line([(33, 78), (36, 78)], "#6a2a1e"); p.line([(28, 74), (27, 88)], h, 3); p.line([(40, 74), (42, 88)], h, 3)
    for y in (86, 89):
        p.dot(33, y, "#e03a3a"); p.dot(35, y, "#4ac8f0"); p.dot(34, y + 1, "#ffe14a")
    p.line([(28, 86), (22, 94), (28, 98)], c, 4); p.oval(29, 98, 2, 2, "#b8744a"); p.line([(40, 86), (46, 90), (46, 96)], "#c8a878", 4)
    for x in range(20, 27, 2):
        p.line([(x, 94), (x, 97)], "#a88450")
    p.line([(20, 66), (32, 102)], "#5a3420", 3); p.line([(17, 58), (22, 72)], "#8a92a4", 2)
    for x, y in ((24, 78), (26, 84), (28, 90), (30, 96)):
        p.dot(x, y, "#ffffff"); p.dot(x + 1, y, "#ffffff")
    # frontiersman, fair hair, fringed jacket, paddle
    p.poly([(58, 104), (59, 84), (73, 84), (76, 104)], "#a8683a"); p.poly([(69, 84), (73, 84), (76, 104), (70, 104)], "#7a4626"); p.poly([(63, 84), (69, 84), (66, 91)], "#e03a3a"); p.oval(66, 75, 6, 7, SKIN); p.d.chord((59, 64, 73, 82), 180, 360, fill="#e8b84a"); p.rect(59, 72, 2, 5, "#e8b84a"); p.rect(72, 72, 2, 5, "#e8b84a"); p.dot(64, 75, INK); p.dot(69, 75, INK); p.line([(65, 79), (68, 79)], "#a8483a")
    p.line([(82, 66), (72, 120)], "#e8b070", 2); p.poly([(74, 112), (71, 126), (67, 124), (70, 111)], "#e8b070"); p.line([(60, 88), (62, 98), (75, 98)], "#a8683a", 4); p.oval(76, 98, 2, 2, SKIN); p.line([(72, 88), (80, 90), (79, 80)], "#7a4626", 4); p.oval(79, 79, 2, 2, SKIN)
    p.poly([(4, 94), (12, 102), (84, 102), (94, 93), (88, 109), (78, 113), (20, 113), (9, 108)], "#b8643a"); p.line([(4, 94), (12, 102), (84, 102), (94, 93)], "#ffd8a0"); p.line([(12, 110), (84, 110)], "#7a3a22")
    for x in range(20, 80, 10):
        p.poly([(x, 104), (x + 5, 104), (x + 2.5, 109)], "#fff2dc"); p.dot(x + 7, 107, "#ffe14a")
    # treasure on the lake bed, seen through the clear water
    p.glow(52, 142, 46, "#ffd86a", .62, .55)
    p.poly([(0, 150), (0, 126), (8, 122), (16, 134), (24, 150)], "#0a2a48"); p.poly([(100, 150), (100, 124), (92, 120), (84, 134), (78, 150)], "#0a2a48")
    p.r.seed(3)
    for _ in range(170):
        x = int(p.r.gauss(52, 13)); y = 149 - int(p.r.random() * max(1, 14 - abs(x - 52) * .5)); p.oval(x, y, 1.4, 1, p.r.choice(["#ffcf4a", "#e8a01e", "#fff2a0", "#c87a1a"]))
    p.poly([(41, 138), (43, 126), (53, 126), (55, 138)], "#ffcf4a"); p.oval(48, 126, 6, 2, "#a8701a"); p.line([(42, 131), (54, 131)], "#c8302e", 2); p.d.arc((36, 127, 44, 135), 90, 270, fill="#ffcf4a", width=2); p.d.arc((52, 127, 60, 135), 270, 90, fill="#ffcf4a", width=2); p.oval(67, 136, 5, 6, "#ffcf4a"); p.oval(67, 134, 2.6, 2, "#8a4a14"); p.rect(65, 138, 5, 1, "#8a4a14"); p.rect(62, 128, 11, 2, "#4ac8f0"); p.rect(34, 140, 4, 3, "#e03a5a"); p.rect(58, 141, 3, 3, "#3fdc7a"); sparkle(p, 48, 122, 3); sparkle(p, 72, 129, 2); sparkle(p, 30, 143, 2)
    return p


def holy_grail():
    p = Poster(145)
    p.sky(["#5a7a9a", "#a8c0cc", "#e8e4cc"], 0, 88)
    # shining cup in the clouds
    rays(p, 50, 20, "#fff2c0", 18, 60, .5, 4); p.glow(50, 20, 24, "#fffbe8", .9)
    for x, y, r in ((22, 34, 13), (78, 34, 13), (40, 38, 12), (62, 38, 12), (4, 26, 10), (97, 26, 10)):
        cloud(p, x, y, r, "#ffffff", "#c8d4e0")
    p.poly([(41, 10), (59, 10), (57, 20), (52, 24), (48, 24), (43, 20)], "#ffcf4a"); p.oval(50, 10, 9, 2, "#a8701a"); p.poly([(54, 12), (58, 12), (56, 20), (52, 23)], "#d8901e"); p.rect(49, 24, 3, 6, "#e8a01e"); p.oval(50, 31, 7, 2, "#ffcf4a"); p.rect(45, 14, 2, 2, "#e03a4a"); p.rect(50, 15, 2, 2, "#3fa8ff"); p.rect(55, 14, 2, 2, "#3fdc7a"); p.line([(43, 11), (45, 19)], "#fff8d0")
    # castle, cow flying over the wall
    g, gd = "#8a8a94", "#62626e"
    p.poly([(0, 90), (0, 84), (30, 76), (70, 82), (100, 72), (100, 100), (0, 100)], "#7a9a5a")
    p.rect(66, 54, 34, 26, g)
    for x, y, w in ((62, 46, 9), (78, 40, 10), (93, 48, 8)):
        p.rect(x, y, w, 82 - y, g); p.rect(x + w - 3, y, 3, 82 - y, gd)
        for i in range(0, w, 3):
            p.rect(x + i, y - 2, 2, 2, g)
        p.rect(x + w // 2 - 1, y + 7, 2, 5, INK)
    for x in range(71, 100, 3):
        p.rect(x, 52, 2, 2, g)
    p.d.chord((72, 64, 84, 90), 180, 360, fill="#3a2a24"); p.rect(72, 76, 13, 7, "#3a2a24")
    p.oval(82, 35, 2, 3, SKIN); p.rect(80, 31, 5, 3, "#c4ccd8"); p.rect(80, 38, 5, 3, "#c83a3e"); p.line([(80, 39), (76, 36)], "#c83a3e")
    p.poly([(26, 54), (30, 47), (43, 45), (48, 50), (45, 57), (30, 60)], "#fff6ea"); p.poly([(33, 47), (39, 46), (38, 53), (32, 54)], "#5a3a2a"); p.poly([(43, 52), (47, 51), (45, 57), (41, 57)], "#5a3a2a"); p.poly([(25, 50), (18, 48), (15, 53), (19, 57), (27, 56)], "#fff6ea"); p.poly([(15, 53), (19, 57), (17, 59), (13, 56)], "#ffb0b0"); p.dot(20, 51, INK); p.line([(23, 48), (24, 44)], "#c8b89a", 2); p.line([(18, 48), (16, 45)], "#c8b89a", 2); p.line([(30, 58), (24, 65)], "#fff6ea", 3); p.line([(34, 59), (32, 67)], "#fff6ea", 3); p.line([(43, 56), (49, 63)], "#fff6ea", 3); p.line([(47, 53), (54, 58)], "#fff6ea", 3); p.dot(24, 66, INK); p.dot(32, 68, INK); p.oval(37, 60, 3, 2, "#ffb0b0"); p.line([(48, 49), (53, 45), (55, 47)], "#5a3a2a")
    for x, y in ((56, 46), (59, 52), (60, 58)):
        p.line([(x, y), (x + 5, y - 1)], "#ffffff")
    # meadow with path
    p.sky(["#8ab05a", "#5a8a44", "#3a6a38"], 90, H); p.poly([(76, 82), (81, 82), (64, 100), (80, 150), (20, 150), (50, 100)], "#c8b080"); p.shade([(64, 100), (80, 150), (56, 150), (56, 100)], "#a88a5a", 6)
    # king skipping as if on a horse, squire knocking coconuts behind
    m = "#8a92a4"
    p.line([(40, 122), (47, 128), (41, 137)], m, 5); p.line([(35, 122), (31, 132), (34, 143)], "#6e768a", 5); p.poly([(39, 135), (45, 138), (43, 141), (38, 139)], INK); p.poly([(31, 141), (38, 141), (40, 145), (31, 145)], INK)
    p.poly([(29, 98), (17, 122), (16, 134), (30, 130)], "#b8a078"); p.poly([(29, 97), (45, 97), (46, 126), (29, 127)], "#fffbf0"); p.poly([(40, 97), (45, 97), (46, 126), (41, 126)], "#d8d0c0"); p.oval(37, 109, 4.6, 4.6, "#ffcf4a")
    for a in range(0, 360, 45):
        p.line([(37, 109), (37 + 7 * cos(a * pi / 180), 109 + 7 * sin(a * pi / 180))], "#ffcf4a")
    p.oval(37, 109, 2.4, 2.4, "#e8901e"); p.rect(29, 118, 17, 2, "#6a3a20")
    p.line([(31, 100), (28, 108), (43, 112)], m, 4); p.line([(43, 100), (50, 106), (55, 104)], m, 4); p.oval(56, 104, 2, 2, SKIN); p.oval(44, 113, 2, 2, SKIN)
    p.oval(37, 89, 8, 8, m); p.oval(38, 90, 5, 6, SKIN); p.poly([(33, 92), (43, 92), (41, 98), (38, 99), (35, 97)], "#8a5a34"); p.line([(36, 93), (40, 93)], "#a8483a"); p.dot(37, 89, INK); p.dot(41, 89, INK); p.poly([(29, 84), (28, 76), (32, 80), (37, 74), (42, 80), (46, 76), (45, 84)], "#ffcf4a"); p.rect(29, 83, 17, 2, "#e8a01e")
    figure(p, 14, 138, .92, "#8a6a44", "#5a4a3a", "#7a4a2a", la=(-6, -23), ra=(6, -23), shade="#6a4e32", shoes="#3a2a20")
    p.poly([(5, 114), (4, 102), (8, 98), (14, 97), (20, 98), (23, 106), (22, 114)], "#5a4a3a"); p.oval(14, 105, 4.6, 5, SKIN); p.rect(10, 100, 9, 2, "#7a4a2a"); p.dot(12, 104, INK); p.dot(16, 104, INK); p.oval(14, 108, 1, 1, "#8a2a2a"); p.rect(1, 106, 5, 24, "#a8885a"); p.oval(3, 105, 4, 3, "#c8a878")
    for s, x in ((-1, 9), (1, 20)):
        p.oval(x, 117, 4, 5, "#6a4228"); p.oval(x - s, 117, 2.6, 4, "#fff8e8")
    for a, b in (((14, 113), (14, 110)), ((13, 121), (12, 124)), ((16, 121), (17, 124)), ((14, 122), (14, 126))):
        p.line([a, b], "#fff2a0")
    # white rabbit guarding its cave, neat little shrub
    p.poly([(68, 128), (70, 108), (78, 100), (92, 98), (100, 104), (100, 130)], "#7a7a84"); p.poly([(70, 108), (78, 100), (92, 98), (86, 104), (78, 108)], "#a4a4ae"); p.oval(86, 119, 9, 11, "#17131e"); p.rect(76, 124, 20, 7, "#5a8a44")
    p.oval(84, 126, 6, 5, "#ffffff"); p.oval(80, 119, 4.4, 4.4, "#ffffff"); p.line([(79, 115), (77, 106)], "#ffffff", 3); p.line([(82, 115), (84, 106)], "#ffffff", 3); p.line([(79, 114), (78, 108)], "#ffa8b8"); p.line([(82, 114), (83, 108)], "#ffa8b8"); p.rect(77, 118, 2, 2, "#e01f2e"); p.rect(82, 118, 2, 2, "#e01f2e"); p.dot(80, 121, "#ff7a9a"); p.rect(79, 122, 3, 3, "#ffffff"); p.dot(80, 124, "#b0a8b8"); p.oval(90, 127, 2, 2, "#e8e8f0")
    for x, y, r in ((62, 141, 7), (69, 137, 7), (75, 142, 7), (67, 144, 8)):
        p.oval(x, y, r, r * .8, "#2f7a3a"); p.oval(x - 1, y - 2, r * .6, r * .4, "#5cb84e")
    for x, y in ((60, 139), (66, 135), (72, 140), (77, 143), (65, 145)):
        p.dot(x, y, "#ff7ab0"); p.dot(x + 1, y, "#ffd0e0")
    for x in range(56, 84, 4):
        p.rect(x, 146, 2, 4, "#fff6ea")
    p.line([(55, 147), (84, 147)], "#fff6ea")
    # golden orb with a little cross on top
    p.oval(93, 142, 5, 5, "#ffcf4a"); p.rect(88, 141, 11, 2, "#a8302e"); p.oval(91, 139, 1.4, 1.2, "#fff8d0"); p.rect(93, 132, 1, 5, "#e8a01e"); p.rect(91, 133, 5, 1, "#e8a01e")
    return p


def life_of_brian():
    p = Poster(146)
    p.sky(["#2a86d8", "#8accf0", "#ffe8b8"], 0, 80); p.oval(16, 16, 8, 8, "#fff6c0"); rays(p, 16, 16, "#c8e8f4", 12, 24, .3, 6); p.oval(16, 16, 8, 8, "#fff6c0")
    # flying saucer out of nowhere
    p.poly([(60, 0), (72, 0), (50, 14), (46, 12)], "#e8f0f8"); p.oval(46, 14, 9, 3, "#8a7ac8"); p.oval(46, 11, 4, 4, "#5cf0c8"); p.dot(45, 10, INK); p.dot(48, 10, INK)
    for x in (39, 44, 49, 53):
        p.dot(x, 15, "#ffe14a")
    # old town of pale stone
    w, wd, wl = "#e8cc98", "#c09a64", "#f8e6be"
    for x, y, b in ((-2, 50, 20), (16, 42, 14), (28, 54, 14)):
        p.rect(x, y, b, 60, wl); p.rect(x + b - 4, y, 4, 60, wd); p.rect(x, y, b, 2, w); p.rect(x + 4, y + 7, 3, 5, "#6a4a34")
    p.d.chord((17, 34, 28, 50), 180, 360, fill="#d8a860"); p.d.chord((20, 35, 27, 48), 180, 260, fill=wl)
    palm(p, 36, 72, 34, "#8a5a34", "#3f9a4a", -3, "#7ac85a")
    # big house with a balcony, mother in the arch
    brick_wall(p, 48, 26, 52, 96, w, "#d8b87e", 11, 7); p.rect(46, 24, 54, 4, wl); p.rect(48, 28, 52, 2, wd); p.shade([(48, 30), (56, 30), (56, 122), (48, 122)], wd, 6)
    p.rect(60, 40, 30, 32, "#4a3024"); p.d.chord((60, 30, 89, 50), 180, 360, fill="#4a3024"); p.d.arc((58, 28, 91, 52), 180, 360, fill=wl, width=2)
    # shutters with a blue curtain
    p.poly([(60, 40), (66, 38), (64, 72), (60, 72)], "#3a7a9a"); p.poly([(90, 40), (84, 38), (86, 72), (90, 72)], "#3a7a9a")
    figure(p, 70, 90, .92, "#fff2dc", "#fff2dc", "#6a4428", la=(-8, -22), ra=(-12, -42), shade="#d8c8a8", face=False); p.dot(68, 52, INK); p.dot(72, 52, INK); p.poly([(65, 53), (65, 57), (68, 60), (72, 60), (75, 57), (75, 53), (73, 55), (67, 55)], "#6a4428"); p.rect(68, 56, 4, 1, "#a8483a")
    figure(p, 82, 88, .84, "#2a2a34", "#2a2a34", "#2a2a34", la=(-14, -40), ra=(9, -18)); p.poly([(76, 58), (76, 50), (82, 46), (88, 50), (89, 60), (86, 58), (86, 52), (78, 52)], "#2a2a34"); p.rect(80, 55, 5, 2, "#7a1a24")
    p.rect(56, 71, 38, 3, wl); p.rect(56, 74, 38, 2, wd)
    for x in range(57, 94, 5):
        p.rect(x, 76, 3, 10, wl); p.rect(x + 2, 76, 1, 10, wd)
    p.rect(54, 86, 42, 4, wl); p.rect(54, 90, 42, 2, wd); p.poly([(58, 92), (64, 92), (58, 99)], wd); p.poly([(92, 92), (86, 92), (92, 99)], wd)
    # washing on a line, flower pot
    p.line([(12, 56), (48, 50)], "#6a4a34")
    for x, y, c in ((18, 56, "#e8503a"), (27, 54, "#ffffff"), (39, 52, "#4a9ac8")):
        p.poly([(x, y), (x + 6, y - 1), (x + 7, y + 9), (x, y + 10)], c)
    p.rect(55, 66, 5, 5, "#c8602e"); p.oval(57, 63, 4, 3, "#3f9a4a"); p.dot(56, 62, "#ff5a8a"); p.dot(59, 63, "#ff5a8a")
    # market stall: false beards on hooks, pots
    p.sky(["#d8b070", "#a87844"], 108, H)
    p.rect(2, 82, 2, 40, "#6a4428"); p.rect(40, 82, 2, 40, "#6a4428"); p.poly([(0, 82), (44, 82), (47, 91), (-3, 91)], "#a83a7a")
    for x in range(0, 46, 9):
        p.poly([(x, 82), (x + 4, 82), (x + 5, 91), (x, 91)], "#ffd86a")
    p.line([(3, 94), (41, 94)], "#6a4428")
    for x, c in ((9, "#3a2418"), (19, "#c8602e"), (29, "#e8e0d8"), (37, "#8a5a34")):
        p.poly([(x - 4, 95), (x + 4, 95), (x + 3, 102), (x, 107), (x - 3, 102)], c); p.oval(x, 97, 2, 1, "#5a3a24"); p.line([(x - 1, 101), (x - 1, 104)], "#a88a6a")
    p.rect(0, 110, 46, 5, "#8a5a34"); p.rect(0, 110, 46, 1, "#c89a5a")
    p.glow(52, 107, 22, "#fff6c0", .8)
    # crowd from behind; one sandal held high, one gourd
    p.r.seed(5)
    for row, (y, n) in enumerate(((122, 9), (134, 8), (147, 7))):
        for i in range(n):
            x = round((i + .5) * 100 / n + (row % 2) * 4 - 3); c = p.r.choice(["#8a5a3a", "#5a7a8a", "#a8683a", "#6a5a7a", "#c8a068", "#7a8a4a", "#a84a3a"]); h = p.r.choice(["#3a2418", "#241812", "#6a4428", "#e8dcc0", "#8a8a92"])
            p.poly([(x - 8, y + 16), (x - 7, y + 6), (x - 3, y + 4), (x + 3, y + 4), (x + 7, y + 6), (x + 8, y + 16)], c); p.oval(x, y, 4.6, 5.4, h)
            if h in ("#e8dcc0", "#8a8a92"):
                p.poly([(x - 5, y), (x + 5, y), (x + 6, y + 8), (x - 6, y + 8)], h); p.rect(x - 4, y - 2, 9, 1, "#5a3a24")
            if (i + row) % 3 == 0 and x not in range(40, 74):
                p.line([(x + 6, y + 8), (x + 9, y - 4)], SKIN, 2); p.dot(x + 9, y - 6, SKIN)
    p.line([(46, 150), (48, 134), (50, 122)], "#a84a3a", 5); p.line([(50, 124), (50, 114)], "#e0a878", 4); p.oval(50, 113, 4, 3, "#e0a878")
    p.poly([(37, 109), (40, 104), (48, 106), (58, 103), (66, 106), (67, 110), (58, 111), (48, 112), (40, 112)], "#8a4a22"); p.poly([(38, 108), (40, 104), (48, 106), (58, 103), (66, 106), (58, 108), (48, 109)], "#d89a54"); p.line([(43, 106), (46, 98), (51, 106)], "#6a3418", 2); p.line([(46, 98), (57, 97), (62, 105)], "#6a3418", 2); p.line([(54, 105), (57, 97)], "#6a3418", 2); p.oval(46, 98, 1.6, 1.6, "#ffcf4a"); p.line([(39, 100), (36, 97)], "#ffffff"); p.line([(66, 100), (69, 96)], "#ffffff"); p.line([(52, 93), (52, 89)], "#ffffff")
    p.line([(83, 150), (86, 136), (85, 128)], "#5a7a8a", 5); p.oval(85, 126, 3, 3, SKIN); p.oval(85, 119, 7, 6, "#e89a2e"); p.oval(85, 110, 4, 4, "#e89a2e"); p.oval(83, 118, 2, 4, "#ffc86a"); p.line([(85, 106), (87, 102)], "#5a8a3a", 2)
    return p


def little_lord():
    p = Poster(147)
    # great hall: panelling, tall window with snow, fireplace, tree
    p.rect(0, 0, W, 104, "#5a2a26"); p.rect(0, 0, W, 5, "#8a5a34")
    for x in range(0, 100, 14):
        p.d.rectangle((x + 1, 8, x + 11, 60), outline="#6e3830")
        p.d.rectangle((x + 1, 64, x + 11, 100), outline="#6e3830")
    p.rect(6, 10, 34, 56, "#c89a5a"); p.d.chord((6, 0, 39, 26), 180, 360, fill="#c89a5a"); p.sky(["#1a2a5a", "#4a6aa0", "#a8c0e0"], 12, 64, 9, 37); p.d.chord((9, 3, 36, 24), 180, 360, fill="#1a2a5a"); p.oval(28, 14, 4, 4, "#fff6d8")
    p.poly([(9, 64), (9, 52), (18, 46), (28, 50), (36, 46), (36, 64)], "#e8f0fa"); p.rect(14, 38, 12, 14, "#4a4a6a"); p.rect(12, 34, 5, 18, "#5a5a7e"); p.rect(24, 32, 5, 20, "#5a5a7e"); p.poly([(11, 34), (18, 34), (14.5, 26)], "#e8f0fa"); p.poly([(23, 32), (30, 32), (26.5, 24)], "#e8f0fa"); p.rect(14, 38, 2, 3, "#ffd86a"); p.rect(26, 37, 2, 3, "#ffd86a"); p.rect(19, 42, 3, 4, "#ffd86a"); pine(p, 33, 56, 14, "#1c3a4a", "#e8f0fa")
    for _ in range(34):
        p.dot(p.r.randrange(9, 37), p.r.randrange(8, 62), "#ffffff")
    p.rect(22, 4, 2, 60, "#c89a5a"); p.rect(9, 30, 28, 2, "#c89a5a"); p.rect(4, 64, 38, 3, "#e8c080")
    p.poly([(2, 4), (12, 4), (8, 36), (4, 68), (0, 68)], "#a82a34"); p.poly([(44, 4), (34, 4), (38, 36), (42, 68), (46, 68)], "#a82a34"); p.line([(5, 6), (4, 60)], "#d8505a"); p.line([(41, 6), (43, 60)], "#7a1a26")
    # fireplace with portrait
    p.d.ellipse((60, 6, 82, 34), fill="#e8a01e"); p.oval(71, 20, 9, 12, "#4a5a4a"); p.poly([(63, 31), (65, 25), (77, 25), (79, 31)], "#c8303e"); p.oval(71, 18, 4, 5, SKIN); p.oval(71, 14, 5, 3, "#e8e4e8"); p.line([(67, 25), (75, 30)], "#5a9af0", 2); p.dot(69, 18, INK); p.dot(73, 18, INK); p.line([(69, 21), (73, 21)], "#e8e4e8")
    p.rect(52, 42, 44, 4, "#e8dcc8"); p.rect(54, 46, 40, 58, "#c8b8a4"); p.rect(60, 54, 28, 50, "#1a0f14"); p.d.chord((60, 48, 87, 62), 180, 360, fill="#1a0f14"); p.glow(74, 92, 24, "#ff7a2e", .8)
    p.poly([(62, 102), (64, 86), (68, 92), (72, 76), (76, 90), (80, 82), (86, 102)], "#ff8a2e"); p.poly([(66, 102), (69, 94), (73, 86), (77, 95), (82, 102)], "#ffe14a"); p.line([(62, 103), (86, 101)], "#5a3424", 3)
    for x in (56, 92):
        p.rect(x, 36, 2, 6, "#fff6dc"); p.dot(x, 34, "#ffcf4a"); p.dot(x + 1, 34, "#ffcf4a"); p.dot(x, 33, "#fff2a0")
    for x in range(54, 95, 6):
        p.oval(x, 47, 3, 2, "#2f7a44"); p.dot(x, 48, "#ff3b4f")
    # carpet
    p.sky(["#a8683a", "#7a4426"], 104, H); p.oval(50, 134, 54, 20, "#a82a3e"); p.oval(50, 134, 50, 17, None, "#e8b04a")
    for x in range(10, 96, 12):
        p.oval(x, 134 + (x % 5), 2, 1.4, "#e8b04a")
    # wing chair, old earl, sore foot on a stool
    g, gd = "#2f5a44", "#1f4030"
    p.poly([(56, 128), (57, 74), (62, 66), (86, 64), (94, 72), (96, 130)], g); p.poly([(84, 66), (86, 64), (94, 72), (96, 130), (84, 130)], gd); p.oval(59, 104, 5, 6, "#3f7a5c"); p.rect(56, 104, 8, 26, "#3f7a5c"); p.oval(92, 104, 5, 6, "#3f7a5c"); p.rect(88, 104, 9, 26, "#3f7a5c"); p.rect(57, 130, 4, 5, "#5a3424"); p.rect(92, 130, 4, 5, "#5a3424")
    for x, y in ((66, 72), (74, 70), (80, 74), (70, 78)):
        p.dot(x, y, "#7ab890")
    p.poly([(65, 94), (72, 90), (81, 90), (87, 95), (87, 120), (66, 120)], "#2a2638"); p.poly([(73, 90), (80, 90), (77, 104)], "#ffffff"); p.poly([(75, 92), (79, 92), (77, 97)], "#8a2a3e"); p.poly([(68, 112), (86, 112), (86, 124), (62, 124)], "#3a3448"); p.line([(70, 119), (54, 124), (44, 128)], "#4a4458", 7); p.line([(80, 122), (78, 138)], "#3a3448", 6); p.poly([(72, 137), (82, 137), (82, 142), (70, 142)], INK)
    p.rect(34, 134, 18, 4, "#c83a4a"); p.rect(36, 138, 2, 7, "#5a3424"); p.rect(48, 138, 2, 7, "#5a3424"); p.oval(41, 129, 7, 5, "#fff6ec"); p.line([(37, 126), (44, 133)], "#c8b8b0"); p.line([(41, 125), (47, 131)], "#c8b8b0")
    p.oval(76, 82, 6, 7.5, "#f0c0a0"); p.oval(76, 76, 6, 3, "#e8e4e8"); p.rect(69, 78, 3, 9, "#e8e4e8"); p.rect(81, 78, 3, 9, "#e8e4e8"); p.line([(73, 85), (79, 85)], "#e8e4e8", 2); p.line([(72, 80), (75, 81)], "#c8c4cc"); p.line([(78, 81), (81, 80)], "#c8c4cc"); p.dot(74, 82, INK); p.dot(79, 82, INK); p.line([(75, 88), (78, 88)], "#a8483a")
    p.line([(85, 97), (90, 108), (84, 113)], "#2a2638", 5); p.oval(83, 113, 2.4, 2.4, "#f0c0a0"); p.line([(83, 110), (88, 146)], "#c89a5a", 2); p.oval(83, 109, 2, 2, "#ffcf4a"); p.line([(67, 97), (60, 104), (52, 102)], "#2a2638", 5)
    # boy: velvet suit, lace collar, sash, curls
    v, vd = "#3a3a8a", "#28286a"
    p.line([(26, 120), (26, 138)], "#2a2036", 4); p.line([(33, 120), (33, 138)], "#2a2036", 4); p.rect(22, 137, 7, 4, INK); p.rect(31, 137, 7, 4, INK); p.rect(24, 137, 2, 1, "#ffcf4a"); p.rect(33, 137, 2, 1, "#ffcf4a"); p.poly([(23, 114), (36, 114), (37, 126), (30, 126), (29, 122), (28, 126), (22, 126)], v)
    p.poly([(21, 98), (38, 98), (38, 116), (21, 116)], v); p.poly([(33, 98), (38, 98), (38, 116), (34, 116)], vd); p.rect(20, 113, 19, 4, "#d8304a"); p.poly([(36, 116), (40, 116), (41, 126), (37, 124)], "#d8304a"); p.line([(22, 101), (16, 110), (18, 118)], v, 5); p.oval(18, 120, 2.4, 2.4, SKIN); p.rect(15, 115, 6, 2, "#ffffff"); p.line([(37, 101), (46, 105), (51, 102)], vd, 5); p.oval(53, 102, 3, 2.4, SKIN); p.rect(48, 100, 2, 6, "#ffffff")
    p.poly([(19, 97), (40, 97), (38, 104), (30, 106), (21, 104)], "#ffffff")
    for x in range(20, 40, 3):
        p.dot(x, 105 - abs(x - 30) // 5, "#c8d0e8"); p.dot(x + 1, 100, "#d8def0")
    p.rect(28, 99, 4, 3, "#d8304a")
    p.oval(30, 86, 10, 10, "#ffd86a"); p.rect(20, 86, 4, 12, "#ffd86a"); p.rect(37, 86, 4, 12, "#ffd86a"); p.oval(30, 88, 6.5, 7.5, SKIN); p.poly([(23, 86), (24, 80), (36, 80), (37, 86), (33, 83), (27, 83)], "#ffe898"); p.line([(21, 88), (22, 96)], "#d8a02e"); p.line([(39, 88), (38, 96)], "#d8a02e"); p.dot(27, 88, "#2a5ab0"); p.dot(33, 88, "#2a5ab0"); p.dot(25, 91, "#ff9a8a"); p.dot(35, 91, "#ff9a8a"); p.line([(28, 92), (32, 92)], "#c8483a"); p.dot(27, 91, "#c8483a"); p.dot(33, 91, "#c8483a")
    # huge good-natured dog
    d, dd = "#c89058", "#8a5a34"
    p.oval(9, 134, 10, 11, d); p.poly([(8, 126), (16, 126), (16, 146), (11, 146)], d); p.rect(9, 144, 9, 4, d); p.oval(9, 116, 8, 8, d); p.oval(13, 120, 5, 4, "#4a3028"); p.oval(16, 118, 2, 1.6, INK); p.dot(10, 114, INK); p.dot(14, 113, INK); p.poly([(1, 112), (6, 110), (5, 122), (1, 122)], dd); p.rect(3, 124, 13, 3, "#d8304a"); p.oval(12, 128, 1.6, 1.6, "#ffcf4a"); p.poly([(13, 123), (16, 123), (15, 128)], "#ff7a9a"); p.shade([(0, 126), (6, 126), (4, 146), (0, 146)], dd, 7)
    return p


def flashdance():
    p = Poster(148)
    p.sky(["#1a1a48", "#4a2a7a", "#a83a7a", "#e8604a"], 0, 120)
    # factory yard glowing behind: steel mill in magenta
    p.poly([(0, 100), (0, 44), (6, 44), (6, 34), (10, 34), (10, 44), (22, 44), (22, 24), (27, 24), (27, 60), (36, 60), (36, 100)], "#120c2a"); p.poly([(100, 100), (100, 40), (94, 40), (94, 20), (89, 20), (89, 52), (80, 52), (74, 60), (74, 100)], "#120c2a")
    for x, y in ((24, 20), (91, 16), (8, 30)):
        for i in range(4):
            p.oval(x + i * 3, y - i * 5, 2 + i, 2 + i, "#5a2a7a" if i % 2 else "#7a3a8a")
    for x, y in ((3, 52), (12, 52), (17, 60), (30, 68), (78, 66), (84, 60), (92, 50), (96, 60), (12, 72), (90, 74)):
        p.rect(x, y, 3, 4, "#ff8a3a")
    # spotlight cone and stage
    p.poly([(44, 0), (58, 0), (90, 128), (12, 128)], "#4a3aa0"); p.shade([(46, 0), (56, 0), (80, 128), (22, 128)], "#8a7ae8", 7); p.shade([(48, 0), (54, 0), (68, 128), (34, 128)], "#d8d0ff", 5)
    p.rect(43, 0, 16, 5, "#4a4a5e"); p.rect(45, 5, 12, 2, "#fff6d8")
    p.sky(["#4a2a7a", "#1a1038"], 122, H); p.oval(50, 130, 46, 11, "#7a5ac8"); p.oval(50, 130, 40, 8, "#b8a8f8"); p.oval(50, 131, 28, 5, "#e8e4ff")
    # falling water
    p.poly([(43, 7), (57, 7), (60, 60), (62, 78), (38, 78), (40, 60)], "#7ad8ff")
    for _ in range(80):
        x, y = p.r.randrange(39, 62), p.r.randrange(8, 74); p.line([(x, y), (x, y + p.r.randrange(3, 9))], p.r.choice(["#ffffff", "#c8f4ff", "#4ab0f0"]))
    for i in range(34):
        a = (180 + i * 180 / 33) * pi / 180; r = 12 + p.r.random() * 24
        x, y = 50 + r * cos(a) * 1.15, 82 + r * sin(a) * .75
        p.oval(x, y, 1, 1, "#ffffff" if i % 2 else "#8ae0ff")
    # dancer on a chair, arched back under the water
    k, rim, s = "#1a0a24", "#ff6ab8", "#d89a72"
    p.rect(58, 80, 3, 49, "#c87a3a"); p.rect(62, 84, 2, 18, "#8a4a24"); p.rect(58, 102, 28, 4, "#c87a3a"); p.rect(58, 105, 28, 1, "#8a4a24"); p.rect(83, 106, 3, 23, "#8a4a24"); p.rect(66, 106, 2, 18, "#6a3418")
    p.line([(76, 98), (88, 108), (87, 118)], s, 6); p.line([(87, 114), (88, 125)], "#ff5fa8", 7); p.line([(85, 117), (90, 117)], "#ffb0d8"); p.line([(85, 121), (90, 121)], "#ffb0d8"); p.poly([(84, 125), (91, 125), (95, 129), (84, 129)], "#ffffff")
    p.line([(76, 97), (90, 88), (95, 76)], s, 6); p.line([(76, 95), (90, 86)], "#ffd0a8"); p.line([(93, 80), (97, 68)], "#ff5fa8", 7); p.line([(92, 74), (97, 76)], "#ffb0d8"); p.poly([(93, 66), (97, 58), (100, 58), (100, 68)], "#ffffff")
    p.poly([(82, 94), (78, 102), (68, 100), (56, 84), (52, 76), (60, 72), (70, 82)], k); p.line([(60, 72), (70, 82), (80, 92)], rim)
    p.line([(56, 76), (46, 84), (38, 96)], s, 4); p.line([(38, 96), (34, 100)], s, 3)
    p.line([(57, 75), (50, 74)], s, 5); p.oval(46, 72, 6, 6, s); p.dot(43, 68, INK); p.line([(46, 65), (48, 66)], "#c8303e")
    for x, y, r in ((42, 76, 5), (38, 79, 5), (41, 83, 5), (36, 85, 4), (45, 79, 4), (39, 89, 3)):
        p.oval(x, y, r, r, "#3a1a18")
    for x, y in ((40, 75), (36, 80), (42, 82), (38, 87), (34, 84)):
        p.d.arc((x - 2, y - 2, x + 2, y + 2), 90, 270, fill="#a85a3a")
    p.line([(58, 73), (56, 60), (54, 48)], s, 3); p.line([(54, 48), (54, 8)], "#ffffff")
    # welding mask, torch and sparks in front
    p.poly([(4, 118), (8, 110), (20, 108), (28, 114), (30, 130), (24, 146), (10, 146), (4, 134)], "#3a4256"); p.poly([(20, 108), (28, 114), (30, 130), (24, 146), (20, 146)], "#242a3a"); p.rect(7, 119, 18, 9, INK); p.rect(9, 121, 14, 5, "#2f8a6a"); p.line([(10, 125), (14, 121)], "#a8ffd8"); p.line([(8, 112), (18, 110)], "#8a96b0"); p.oval(28, 122, 2, 3, "#8a96b0"); p.line([(10, 134), (22, 134)], "#5a6680"); p.line([(11, 138), (21, 138)], "#5a6680")
    p.glow(68, 142, 24, "#ffb03a", .75); p.line([(98, 150), (86, 144), (74, 142)], "#c4ccd8", 4); p.line([(98, 150), (86, 144)], "#a8302e", 5); p.poly([(76, 139), (76, 145), (68, 142)], "#9ae8ff"); sparkle(p, 67, 142, 4, "#ffffff")
    for i in range(38):
        a = p.r.random() * 2 * pi; r = 5 + p.r.random() * 20
        p.line([(66 + r * cos(a), 142 + r * sin(a) * .8), (66 + (r + 3) * cos(a), 142 + (r + 3) * sin(a) * .8)], p.r.choice(["#ffe14a", "#ff9a2e", "#ffffff"]))
    return p


def otto():
    p = Poster(149)
    p.sky(["#3aa0e8", "#a8dcf8", "#fff2d0"], 0, 88); cloud(p, 14, 40, 9, "#ffffff", "#d0e8f4"); cloud(p, 92, 40, 9, "#ffffff", "#d0e8f4")
    # jumbo jet wobbling through the sky
    p.poly([(10, 26), (16, 17), (30, 13), (84, 8), (96, 1), (94, 14), (88, 20), (34, 30), (18, 31)], "#ffffff"); p.poly([(12, 28), (88, 17), (88, 20), (34, 30), (18, 31)], "#b8c8dc"); p.poly([(84, 8), (92, 0), (99, 0), (95, 13)], "#e03a3e"); p.poly([(46, 22), (64, 19), (84, 34), (76, 36)], "#8aa0bc"); p.poly([(48, 12), (62, 10), (72, 2), (66, 2)], "#c8d4e4"); p.oval(66, 32, 4, 2.6, "#e03a3e"); p.poly([(14, 21), (18, 17), (24, 16), (23, 21)], "#2a4a7a"); p.line([(26, 24), (86, 14)], "#e03a3e")
    for x in range(30, 84, 5):
        p.rect(x, round(20 - (x - 30) * .17), 2, 3, "#2a4a7a")
    # harbour city: church tower, cranes, warehouse gables
    c = "#7a9ab8"
    p.rect(16, 52, 9, 34, c); p.poly([(15, 52), (26, 52), (20.5, 30)], "#4a9a8a"); p.rect(17, 55, 7, 2, "#4a9a8a"); p.oval(20.5, 62, 3, 3, "#fff6dc"); p.line([(20, 62), (20, 60)], INK); p.line([(20, 62), (22, 63)], INK)
    for x, h in ((0, 20), (8, 16), (27, 18), (36, 22)):
        p.rect(x, 86 - h, 8, h, "#b8584a"); p.poly([(x, 86 - h), (x + 8, 86 - h), (x + 4, 79 - h)], "#8a3a34")
        for y in range(89 - h, 84, 5):
            p.rect(x + 2, y, 1, 2, "#ffe8b0"); p.rect(x + 5, y, 1, 2, "#ffe8b0")
    for x in (76, 90):
        p.line([(x, 86), (x, 56)], "#3a6a8a", 2); p.line([(x + 6, 86), (x + 6, 60)], "#3a6a8a", 2); p.line([(x - 8, 50), (x + 9, 60)], "#3a6a8a", 2); p.line([(x - 7, 51), (x - 7, 70)], "#3a6a8a"); p.rect(x - 9, 70, 5, 4, "#e8903a")
    p.sky(["#3a8ab8", "#2a6a9a"], 86, 100); ripples(p, 87, 99, "#a8e0f4", 14)
    # dyke with sheep
    p.sky(["#6ac04a", "#3f9a3a", "#2a7a34"], 100, H); p.d.chord((-30, 94, 130, 140), 180, 360, fill="#6ac04a"); p.shade([(0, 116), (100, 108), (100, 150), (0, 150)], "#3f9a3a", 6)
    for x, y in ((9, 108), (90, 106), (80, 113)):
        p.oval(x, y, 5, 3.4, "#ffffff"); p.oval(x - 5, y - 1, 2, 2, INK); p.rect(x - 3, y + 3, 1, 3, INK); p.rect(x + 2, y + 3, 1, 3, INK)
    # the comedian hopping along: cap, thin fair hair, striped shirt, dungarees
    b, bd = "#3a6ac8", "#28489a"
    p.oval(52, 142, 20, 3, "#1f5a2a")
    p.line([(47, 110), (36, 118), (43, 130)], b, 8); p.line([(56, 110), (66, 112), (72, 126)], bd, 8); p.poly([(38, 128), (47, 127), (48, 131), (32, 134)], "#ffffff"); p.line([(33, 134), (47, 131)], "#e03a3e"); p.poly([(68, 125), (76, 124), (83, 130), (70, 131)], "#ffffff"); p.line([(70, 131), (82, 130)], "#e03a3e")
    p.poly([(42, 84), (62, 84), (63, 112), (41, 112)], "#ffe14a")
    for y in range(86, 98, 4):
        p.rect(42, y, 21, 2, "#e8503a")
    p.poly([(43, 96), (60, 96), (62, 114), (41, 114)], b); p.poly([(56, 96), (60, 96), (62, 114), (56, 114)], bd); p.line([(45, 84), (46, 97)], b, 2); p.line([(58, 84), (57, 97)], bd, 2); p.dot(46, 97, "#ffcf4a"); p.dot(57, 97, "#ffcf4a"); p.rect(47, 100, 9, 6, bd); p.oval(51, 102, 2, 1.6, "#ffffff")
    p.line([(43, 87), (31, 92), (25, 82)], "#ffe14a", 5); p.line([(31, 92), (27, 86)], "#e8503a", 5); p.line([(61, 87), (74, 90), (80, 80)], "#ffe14a", 5); p.line([(74, 90), (78, 84)], "#e8503a", 5)
    for hx, hy in ((24, 78), (81, 76)):
        p.oval(hx, hy, 3, 3, SKIN)
        for a in (-150, -110, -70, -30):
            p.line([(hx, hy), (hx + 5 * cos(a * pi / 180), hy + 5 * sin(a * pi / 180))], SKIN)
    h = "#f4d880"
    for i in range(-5, 6):
        if abs(i) > 1:
            p.line([(52 + i * 1.5, 62), (52 + i * 2.6, 74), (52 + i * 3.4, 80 + abs(i) % 3)], h if i % 2 else "#d8b04a", 2)
    p.poly([(44, 60), (60, 60), (60, 74), (56, 82), (48, 82), (44, 74)], SKIN); p.oval(46, 67, 3, 3.4, "#ffffff"); p.oval(57, 67, 3, 3.4, "#ffffff"); p.dot(47, 67, "#2a5ab0"); p.dot(47, 68, INK); p.dot(56, 67, "#2a5ab0"); p.dot(56, 68, INK); p.line([(51, 67), (50, 73), (53, 73)], "#d8946a"); p.d.chord((45, 70, 59, 82), 10, 170, fill="#7a1a24"); p.rect(48, 77, 8, 2, "#ffffff"); p.line([(43, 63), (48, 62)], "#d8b04a"); p.line([(55, 62), (60, 63)], "#d8b04a")
    p.d.chord((42, 46, 61, 72), 180, 360, fill="#e03a3e"); p.d.chord((52, 46, 61, 72), 270, 360, fill="#a8242e"); p.poly([(41, 58), (62, 58), (70, 62), (58, 62), (41, 61)], "#ffffff"); p.dot(51, 46, "#ffffff"); p.dot(52, 46, "#ffffff")
    # tea with a rose, wine bottle worth a fortune, unpaid bills
    p.poly([(3, 130), (17, 126), (21, 144), (7, 148)], "#fff6dc")
    for i in range(4):
        p.line([(6 + i, 132 + i * 3), (14 + i, 130 + i * 3)], "#8a7a8a")
    p.line([(13, 143), (18, 141)], "#e03a3e", 2)
    p.rect(27, 134, 8, 16, "#2a6a3a"); p.rect(29, 126, 4, 9, "#2a6a3a"); p.rect(29, 125, 4, 3, "#c8303e"); p.rect(27, 139, 8, 7, "#fff2d0"); p.oval(31, 142, 2, 2, "#8a2a4a"); p.rect(28, 135, 1, 4, "#8ad89a")
    p.oval(85, 147, 12, 2, "#ffffff"); p.poly([(76, 134), (94, 134), (91, 146), (79, 146)], "#ffffff"); p.d.arc((91, 134, 99, 143), 270, 100, fill="#ffffff", width=2); p.oval(85, 134, 9, 2, "#a8501e"); p.oval(85, 140, 3, 3, "#e0506a"); p.dot(85, 140, "#ffc0cc"); p.line([(80, 142), (81, 140)], "#3f9a4a"); p.line([(90, 142), (89, 140)], "#3f9a4a"); p.line([(82, 130), (84, 127), (82, 124)], "#ffffff"); p.line([(88, 130), (90, 127), (88, 124)], "#ffffff")
    return p


def wanda():
    p = Poster(150)
    # room above the tank: window on a grey city, court wig on its stand
    p.rect(0, 0, W, 52, "#d8a878"); p.shade([(0, 0), (100, 0), (100, 52), (0, 52)], "#e8c090", 6)
    p.rect(4, 3, 46, 44, "#ffffff"); p.sky(["#8ab0d0", "#d8e4ec"], 5, 45, 6, 48)
    p.d.chord((12, 19, 30, 39), 180, 360, fill="#6a86a0"); p.rect(14, 28, 15, 17, "#7a96b0"); p.rect(20, 12, 2, 8, "#6a86a0"); p.oval(21, 13, 2, 2, "#ffcf4a")
    for x in range(15, 29, 3):
        p.rect(x, 31, 1, 12, "#b8c8d8")
    p.rect(35, 14, 7, 31, "#8a7a6a"); p.poly([(34, 14), (43, 14), (38.5, 5)], "#5a6a5a"); p.oval(38.5, 19, 3, 3, "#fff6dc"); p.line([(38, 19), (38, 17)], INK); p.line([(38, 19), (40, 19)], INK); p.rect(44, 32, 4, 13, "#a8604a"); p.rect(6, 38, 6, 7, "#a8604a"); p.rect(26, 3, 2, 44, "#ffffff"); p.rect(4, 24, 46, 2, "#ffffff"); p.rect(2, 46, 50, 3, "#ffffff")
    p.rect(74, 40, 4, 10, "#6a3a24"); p.oval(76, 49, 9, 2, "#6a3a24"); p.oval(76, 28, 11, 14, "#c8b090"); p.d.chord((62, 8, 90, 42), 180, 360, fill="#f4f0e8"); p.rect(62, 24, 6, 18, "#f4f0e8"); p.rect(84, 24, 6, 18, "#f4f0e8")
    for y in range(11, 42, 4):
        for x in ((62, 65, 85, 88) if y > 24 else range(65, 89, 4)):
            p.d.arc((x - 1, y - 1, x + 2, y + 2), 0, 200, fill="#b0a898")
    p.line([(64, 42), (62, 50)], "#f4f0e8", 2); p.line([(88, 42), (90, 50)], "#f4f0e8", 2)
    # aquarium
    p.rect(2, 50, 96, 92, "#2a3a4a"); p.rect(2, 50, 96, 4, "#4a5a70"); p.sky(["#5ae0e8", "#1fa8c8", "#1a6aa8", "#1a3f7a"], 57, 138, 5, 95); p.rect(5, 54, 90, 3, "#c8f8ff"); p.line([(5, 57), (94, 57)], "#ffffff")
    p.shade([(20, 57), (34, 57), (18, 124), (5, 124), (5, 100)], "#a8f4f8", 4); p.shade([(56, 57), (64, 57), (44, 130), (30, 130)], "#a8f4f8", 3)
    # plants
    for x, h, c in ((10, 46, "#2f9a5a"), (15, 34, "#4ac87a"), (88, 52, "#2f9a5a"), (83, 36, "#4ac87a"), (92, 30, "#c84a7a")):
        p.line([(x + round(2 * sin(y / 5)), y) for y in range(130, 130 - h, -2)], c, 3)
    p.poly([(5, 130), (30, 126), (60, 129), (95, 125), (95, 138), (5, 138)], "#e8c888")
    for _ in range(50):
        p.dot(p.r.randrange(5, 95), p.r.randrange(130, 138), p.r.choice(["#c8a05a", "#fff2c0", "#ff9a7a"]))
    # the star of the tank: a big striped angelfish with lashes
    f, fd = "#ffd84a", "#e89a1e"
    p.poly([(44, 82), (58, 58), (64, 60), (58, 78)], fd); p.poly([(44, 96), (56, 122), (62, 121), (58, 98)], fd); p.poly([(66, 88), (82, 76), (79, 90), (83, 103)], fd); p.oval(50, 89, 21, 15, f); p.poly([(30, 84), (23, 90), (31, 95)], f)
    for pts in ([(40, 76), (45, 74), (45, 104), (40, 102)], [(54, 74), (59, 77), (59, 101), (54, 104)]):
        p.poly(pts, "#2a2a3e")
    p.line([(67, 88), (79, 82)], "#fff2b0"); p.line([(67, 92), (79, 96)], "#fff2b0"); p.line([(56, 64), (50, 76)], "#fff2b0"); p.line([(55, 116), (51, 104)], "#fff2b0"); p.oval(34, 85, 3.6, 3.6, "#ffffff"); p.oval(33, 85, 1.6, 2, INK); p.line([(31, 81), (28, 78)], INK); p.line([(34, 80), (33, 77)], INK); p.line([(37, 81), (38, 78)], INK); p.poly([(22, 89), (27, 88), (27, 93), (22, 92)], "#f03a5a"); p.poly([(48, 90), (54, 87), (52, 96)], fd); p.shade([(32, 98), (66, 98), (60, 104), (40, 104)], fd, 8)
    for x, y, r in ((18, 82, 2), (15, 74, 3), (19, 66, 2), (14, 61, 1.5)):
        p.oval(x, y, r, r, None, "#ffffff")
    # a small frightened fish; little treasure chest with key and loot
    p.oval(78, 66, 5, 3, "#ff7a4a"); p.poly([(82, 66), (87, 62), (87, 70)], "#ff7a4a"); p.rect(77, 63, 2, 7, "#ffffff"); p.dot(75, 65, INK)
    p.rect(51, 118, 24, 13, "#8a4a24"); p.d.chord((51, 106, 74, 126), 180, 360, fill="#3a1a14"); p.poly([(51, 114), (54, 104), (72, 103), (75, 113)], "#a85a2e"); p.rect(51, 117, 24, 2, "#ffcf4a"); p.rect(61, 118, 4, 6, "#ffcf4a"); p.rect(55, 118, 2, 13, "#c8861e"); p.rect(70, 118, 2, 13, "#c8861e")
    for x, c in ((54, "#ffffff"), (58, "#ff3b5a"), (62, "#8af0ff"), (66, "#5cf08a"), (70, "#ffffff")):
        p.poly([(x, 117), (x + 1, 113), (x + 4, 113), (x + 5, 117)], c)
    for x, y in ((41, 131), (80, 132), (33, 134)):
        p.poly([(x - 4, y - 2), (x - 2, y - 5), (x + 2, y - 5), (x + 4, y - 2), (x, y + 3)], "#d8f8ff"); p.line([(x - 4, y - 2), (x + 4, y - 2)], "#5ab8e8"); p.poly([(x, y - 2), (x + 4, y - 2), (x, y + 3)], "#8ad0f0"); sparkle(p, x - 2, y - 5, 2)
    p.oval(20, 126, 4, 4, None, "#ffcf4a", 2); p.line([(24, 128), (33, 132)], "#ffcf4a", 2); p.line([(30, 131), (29, 134)], "#ffcf4a", 2); p.line([(33, 132), (32, 135)], "#ffcf4a", 2)
    # paper cone of chips on the shelf
    p.rect(0, 142, W, 8, "#8a5a34"); p.rect(0, 142, W, 1, "#c89a5a")
    for x1, y1, x2, y2 in ((80, 134, 76, 121), (84, 134, 83, 119), (88, 134, 90, 120), (92, 134, 97, 122), (86, 134, 86, 123), (78, 136, 71, 126)):
        p.line([(x1, y1), (x2, y2)], "#ffd86a", 3); p.line([(x1 + 1, y1), (x2 + 1, y2)], "#d89a2e")
    p.poly([(74, 132), (98, 132), (90, 150), (82, 150)], "#fff6ea"); p.poly([(74, 132), (82, 132), (85, 150), (82, 150)], "#d8d0c8")
    for y in (136, 139, 142, 145):
        p.line([(84, y), (93 - (y - 136) // 2, y)], "#a8a0a8")
    p.poly([(5, 57), (9, 57), (5, 90)], "#ffffff")
    return p


def naked_gun():
    p = Poster(151)
    p.sky(["#141a4a", "#3a3a8a", "#8a5ab0", "#f09a8a"], 0, 60); p.stars(22, 26)
    # baseball stadium at night, full stands
    for x in (10, 88):
        p.rect(x, 12, 2, 40, "#5a5a7a"); p.rect(x - 7, 4, 16, 10, "#3a3a54"); p.glow(x, 9, 20, "#fffbe0", .7)
        for i in range(4):
            for j in range(2):
                p.rect(x - 6 + i * 4, 5 + j * 4, 3, 3, "#ffffff")
    p.rect(32, 8, 34, 22, "#1f4a3a"); p.d.rectangle((32, 8, 65, 29), outline="#c8d0c8"); p.rect(38, 30, 2, 14, "#5a5a7a"); p.rect(58, 30, 2, 14, "#5a5a7a"); p.oval(49, 5, 4, 4, "#fff6dc"); p.line([(49, 5), (49, 3)], INK); p.line([(49, 5), (51, 5)], INK)
    for y in (13, 19):
        for x in range(36, 63, 5):
            p.rect(x, y, 3, 4, "#ffcf4a" if (x + y) % 3 else "#8a9a5a")
    p.poly([(0, 34), (50, 42), (100, 34), (100, 74), (0, 74)], "#4a3a6a"); p.r.seed(7)
    for y in range(38, 72, 4):
        for x in range(y % 8 // 4, 100, 3):
            if y > 37 + 7 * (1 - abs(x - 50) / 50):
                p.rect(x, y, 2, 2, p.r.choice(["#e8b088", "#c88a5a", "#f0d070", "#e05a5a", "#5a9ad8", "#ffffff", "#7a5a9a"]))
    # royal box with an elderly guest in hat and pearls, waving
    p.rect(66, 34, 32, 34, "#7a1a34"); p.rect(68, 37, 28, 20, "#c83a54"); p.poly([(64, 34), (100, 34), (97, 28), (67, 28)], "#ffcf4a"); p.poly([(77, 28), (76, 22), (79, 25), (82, 20), (85, 25), (88, 22), (87, 28)], "#ffcf4a"); p.poly([(68, 37), (74, 37), (68, 52)], "#e8a01e"); p.poly([(96, 37), (90, 37), (96, 52)], "#e8a01e")
    p.poly([(74, 59), (76, 52), (88, 52), (90, 59)], "#8ad0e8"); p.oval(82, 47, 4, 5, SKIN); p.oval(78, 46, 2, 3, "#e8e4e8"); p.oval(86, 46, 2, 3, "#e8e4e8"); p.oval(82, 42, 7, 1.6, "#5ab0d0"); p.d.chord((78, 36, 86, 46), 180, 360, fill="#8ad0e8"); p.oval(86, 40, 1.6, 1.6, "#ff9ac0"); p.dot(80, 47, INK); p.dot(84, 47, INK); p.line([(81, 50), (83, 50)], "#c83a4a")
    for x in range(79, 86, 2):
        p.dot(x, 53, "#ffffff")
    p.line([(76, 55), (71, 51), (72, 46)], "#8ad0e8", 3); p.oval(72, 44, 1.8, 2, "#ffffff"); p.rect(66, 57, 32, 11, "#ffcf4a"); p.rect(67, 59, 30, 8, "#a8243e")
    for x in range(69, 97, 6):
        p.d.arc((x, 55, x + 5, 64), 0, 180, fill="#ffcf4a")
    # field: outfield grass, clay diamond
    p.sky(["#5cc04a", "#3f9a3e"], 72, H); p.rect(0, 70, W, 3, "#ffffff")
    for x in range(0, 100, 20):
        p.shade([(x, 73), (x + 10, 73), (x * 1.6 - 18, 150), (x * 1.6 - 38, 150)], "#7ad860", 6)
    p.oval(50, 112, 60, 27, "#c8824a"); p.poly([(50, 88), (82, 108), (50, 128), (18, 108)], "#5cc04a"); p.line([(50, 88), (82, 108), (50, 128), (18, 108), (50, 88)], "#ffffff")
    for x, y in ((50, 88), (82, 108), (18, 108)):
        p.poly([(x - 4, y), (x, y - 2), (x + 4, y), (x, y + 2)], "#ffffff")
    p.oval(50, 106, 8, 3, "#c8824a"); p.rect(48, 105, 4, 1, "#ffffff")
    # umpire carried away by his own dance, a policeman's tie under the padding
    n, nd = "#2a2a3e", "#17172a"
    p.oval(34, 121, 18, 2.4, "#8a5228")
    p.line([(36, 98), (44, 108), (42, 120)], "#7a7a88", 6); p.line([(31, 98), (20, 102), (17, 114)], "#8e8e9c", 6); p.rect(38, 119, 9, 3, INK); p.poly([(12, 113), (20, 114), (18, 118), (9, 117)], INK)
    p.poly([(26, 74), (42, 74), (41, 100), (27, 100)], n); p.rect(29, 78, 11, 19, "#c8a068")
    for y in (81, 85, 89, 93):
        p.line([(29, y), (39, y)], "#8a6434")
    p.poly([(31, 74), (38, 74), (34, 80)], "#ffffff"); p.poly([(33, 75), (36, 75), (36, 84), (34.5, 87), (33, 84)], "#c8303e")
    p.line([(27, 77), (17, 72), (12, 61)], n, 5); p.oval(11, 59, 2.6, 2.6, SKIN); p.line([(10, 57), (8, 53)], SKIN, 2); p.line([(41, 77), (52, 78), (58, 68)], nd, 5); p.oval(59, 66, 2.6, 2.6, SKIN); p.line([(59, 65), (63, 62)], SKIN, 2)
    p.rect(32, 71, 5, 4, SKIN); p.oval(34, 64, 6, 7, SKIN); p.rect(28, 59, 3, 7, "#e4e4ec"); p.rect(38, 59, 3, 7, "#e4e4ec"); p.d.chord((27, 53, 41, 67), 180, 360, fill="#e4e4ec"); p.poly([(27, 58), (41, 58), (45, 60), (41, 61), (27, 60)], n); p.d.chord((28, 49, 40, 66), 180, 360, fill=n); p.dot(32, 64, INK); p.dot(37, 64, INK); p.line([(31, 62), (33, 62)], "#a8a4b0"); p.line([(36, 62), (38, 62)], "#a8a4b0"); p.oval(35, 68, 2, 1.6, "#7a1a24")
    # behind the turning lamp on the roof of a police car
    p.poly([(28, 150), (36, 137), (92, 137), (100, 150)], "#e8ecf4"); p.poly([(36, 137), (92, 137), (94, 141), (34, 141)], "#ffffff"); p.poly([(14, 150), (28, 150), (32, 143), (14, 146)], INK); p.poly([(114, 150), (100, 150), (96, 143), (114, 146)], INK)
    p.glow(64, 128, 32, "#ff3b4f", .5); p.shade([(60, 126), (14, 104), (14, 136)], "#ff7a7a", 2); p.shade([(68, 126), (114, 104), (114, 136)], "#ff7a7a", 4)
    p.rect(49, 137, 31, 5, "#3a3a4e"); p.rect(49, 137, 31, 1, "#8a92a4"); p.d.chord((51, 110, 77, 160), 180, 360, fill="#e01f34"); p.rect(51, 134, 27, 3, "#e01f34"); p.d.chord((55, 114, 73, 152), 180, 360, fill="#ff6a6a"); p.rect(60, 122, 8, 14, "#ffe8a0"); p.rect(62, 124, 4, 10, "#ffffff"); p.line([(55, 122), (54, 133)], "#ffd0d0", 2); p.line([(74, 122), (76, 134)], "#8a0f24", 2)
    # ball flying out of the field
    p.oval(88, 94, 5, 5, "#ffffff"); p.d.arc((80, 89, 88, 99), 300, 60, fill="#e03a3e"); p.d.arc((88, 89, 96, 99), 120, 240, fill="#e03a3e"); p.line([(94, 88), (99, 83)], "#ffffff"); p.line([(95, 91), (99, 88)], "#ffffff")
    return p


def lebowski():
    p = Poster(152)
    p.sky(["#0c0a2e", "#2a1a5e", "#5a2a7e", "#b84a7a"], 0, 72); p.stars(60, 50)
    # giant bowling ball as a moon
    p.glow(74, 26, 32, "#8a6af0", .7); p.oval(74, 26, 18, 18, "#2a2a7a"); p.oval(73, 25, 16, 16, "#3a3aa8"); p.oval(68, 19, 7, 6, "#7a7ae8"); p.oval(65, 16, 2.6, 2, "#ffffff"); p.oval(76, 21, 2, 2.4, "#0c0a2e"); p.oval(83, 22, 2, 2.4, "#0c0a2e"); p.oval(79, 29, 2.4, 2.8, "#0c0a2e")
    for i, c in enumerate(("#5a4ab8", "#4a4ad0")):
        p.d.arc((60 + i * 4, 18 + i * 3, 88 - i, 42 - i), 40, 140, fill=c, width=1)
    # sea of lights of the big city, palms on the hill line
    p.sky(["#3a1a5a", "#1a1038"], 70, 104); p.r.seed(9)
    for r in range(0, 13):
        x2 = -90 + r * 23; p.line([(50 + (r - 6) * 3, 70), (x2, 104)], "#8a4a6a")
    for y in (73, 77, 83, 91):
        p.line([(0, y), (100, y)], "#8a4a6a")
    for _ in range(170):
        y = 70 + int(34 * p.r.random() ** 1.4); p.dot(p.r.randrange(W), y, p.r.choice(["#ffd86a", "#ffb04a", "#fff6d0", "#ff7a7a", "#7ae0ff"]))
    for x, h in ((8, 14), (13, 22), (20, 17), (26, 11)):
        p.rect(x, 71 - h, 5, h, "#1f1240")
        for y in range(73 - h, 70, 3):
            p.dot(x + 1, y, "#ffd86a"); p.dot(x + 3, y, "#ffd86a") if y % 2 else None
    # polished lane with pins
    p.sky(["#e8a858", "#c87a34"], 104, H); p.poly([(0, 104), (24, 104), (0, 132)], "#2a1634"); p.poly([(100, 104), (76, 104), (100, 132)], "#2a1634"); p.line([(24, 104), (0, 132)], "#8a92a4", 2); p.line([(76, 104), (100, 132)], "#8a92a4", 2)
    for i in range(-5, 6):
        p.line([(50 + i * 5, 104), (50 + i * 13, 150)], "#a8602a")
    for x in (30, 40, 50, 60, 70):
        p.poly([(x, 136 - abs(x - 50) * .3), (x + 2, 141 - abs(x - 50) * .3), (x - 2, 141 - abs(x - 50) * .3)], "#7a2a24")
    def pin(x, y, k):
        p.oval(x, y - 6 * k, 3 * k, 6 * k, "#ffffff"); p.rect(round(x - 1.4 * k), round(y - 15 * k), max(2, round(2.8 * k)), round(6 * k), "#ffffff"); p.oval(x, y - 16 * k, 2 * k, 2.4 * k, "#ffffff"); p.rect(round(x - 1.4 * k), round(y - 14 * k), max(2, round(2.8 * k)), 1, "#e03a3e"); p.rect(round(x - 1.4 * k), round(y - 12 * k), max(2, round(2.8 * k)), 1, "#e03a3e"); p.line([(x + 2 * k, y - 9 * k), (x + 2 * k, y - 2 * k)], "#b8b4d0")
    for x, y in ((32, 112), (44, 112), (56, 112), (68, 112), (38, 116), (50, 116), (62, 116), (44, 121), (56, 121), (50, 127)):
        pin(x, y, .95)
    # rug flying with its owner in a bathrobe
    a, b, c = "#a82a34", "#e8c06a", "#2a3a6a"
    p.poly([(4, 88), (24, 74), (92, 70), (97, 82), (76, 98), (16, 100)], "#0f0a24")
    p.poly([(3, 84), (24, 70), (60, 72), (93, 64), (97, 77), (76, 92), (44, 92), (12, 97)], a); p.line([(3, 84), (24, 70), (60, 72), (93, 64), (97, 77), (76, 92), (44, 92), (12, 97), (3, 84)], b, 2)
    p.line([(10, 85), (26, 74), (60, 76), (89, 69), (91, 76), (74, 88), (44, 88), (16, 92), (10, 85)], c, 2)
    for x, y in ((20, 84), (32, 81), (72, 81), (83, 76)):
        p.poly([(x - 5, y), (x, y - 3), (x + 5, y), (x, y + 3)], b); p.poly([(x - 2, y), (x, y - 1), (x + 2, y), (x, y + 1)], c)
    for i in range(6):
        p.line([(3 + i * 2, 85 + i * 2), (0 + i * 2, 88 + i * 2)], "#fff2c8")
    w, wd = "#d8c4a0", "#a8906a"
    p.line([(48, 80), (62, 84), (70, 80)], "#8a9ac0", 7); p.line([(44, 80), (54, 88), (66, 88)], "#a8b8dc", 7); p.oval(72, 79, 3, 3, SKIN); p.oval(69, 88, 3, 3, SKIN); p.line([(70, 76), (73, 82)], "#6a3a24"); p.line([(67, 85), (70, 91)], "#6a3a24")
    p.poly([(34, 52), (55, 52), (58, 84), (50, 88), (28, 88)], w); p.poly([(50, 52), (55, 52), (58, 84), (52, 86)], wd); p.poly([(41, 52), (50, 52), (49, 78), (43, 78)], "#ffffff"); p.line([(40, 52), (43, 66), (41, 80)], wd); p.line([(51, 52), (49, 66), (52, 82)], "#8a744e"); p.rect(33, 71, 24, 2, wd)
    for y in range(58, 84, 6):
        p.line([(31, y), (39, y)], "#c0a880")
    p.line([(36, 56), (24, 64), (22, 54)], w, 6); p.line([(54, 56), (63, 64), (56, 70)], wd, 6); p.oval(54, 71, 2.6, 2.6, SKIN); p.oval(22, 50, 3, 3, SKIN)
    h = "#a8743a"
    p.oval(45, 38, 10, 11, h); p.poly([(35, 38), (55, 38), (57, 54), (52, 52), (38, 52), (33, 54)], h); p.oval(46, 39, 6.5, 8, SKIN); p.poly([(39, 38), (40, 31), (46, 29), (52, 31), (53, 38), (48, 33)], h); p.poly([(39, 42), (53, 42), (52, 48), (46, 53), (40, 48)], "#8a5a2a"); p.rect(44, 44, 5, 1, "#e08a7a"); p.rect(39, 37, 6, 4, INK); p.rect(47, 37, 6, 4, INK); p.rect(44, 37, 4, 1, INK); p.line([(40, 39), (42, 37)], "#8a7ae8"); p.line([(48, 39), (50, 37)], "#8a7ae8"); p.line([(36, 40), (36, 51)], "#d8a05a"); p.line([(55, 42), (55, 51)], "#7a5024")
    # creamy cocktail in the hand
    p.poly([(15, 38), (27, 38), (26, 51), (16, 51)], "#e8f4ff"); p.poly([(16, 41), (26, 41), (26, 45), (16, 45)], "#fff2dc"); p.poly([(16, 45), (26, 45), (25, 50), (17, 50)], "#a87850"); p.rect(18, 40, 4, 3, "#ffffff"); p.rect(22, 42, 3, 3, "#d8f0ff"); p.line([(25, 38), (28, 32)], "#e03a3e")
    # ball rolling in, two-tone shoes, carton of milk
    p.oval(14, 142, 11, 2, "#6a3a1a"); p.oval(14, 132, 11, 11, "#1a8a7a"); p.oval(13, 131, 9, 9, "#2fc0a0"); p.oval(10, 127, 3, 2.4, "#c8fff0"); p.oval(16, 128, 1.4, 1.4, INK); p.oval(20, 130, 1.4, 1.4, INK); p.oval(16, 134, 1.6, 1.6, INK)
    p.poly([(70, 142), (72, 134), (80, 134), (90, 138), (94, 142), (94, 145), (70, 145)], "#e8dcc0"); p.poly([(72, 134), (78, 134), (78, 145), (70, 145), (70, 142)], "#c83a3e"); p.poly([(88, 137), (94, 142), (94, 145), (86, 145)], "#c83a3e"); p.rect(70, 145, 25, 2, "#8a5a34"); p.line([(80, 136), (82, 135)], INK); p.line([(82, 137), (84, 136)], INK); p.line([(84, 138), (86, 137)], INK); p.line([(70, 142), (77, 142)], "#8a1f2a")
    return p


def bang_boom_bang():
    p = Poster(153)
    p.sky(["#4a6a8a", "#9ab0b8", "#e8d8b0"], 0, 64)
    # Ruhr valley: pit tower, chimney, brick houses
    k = "#4a4454"
    p.line([(70, 64), (78, 16)], k, 2); p.line([(92, 64), (82, 16)], k, 2); p.line([(73, 48), (90, 48)], k); p.line([(76, 34), (86, 34)], k); p.line([(73, 48), (86, 34)], k); p.line([(89, 48), (76, 34)], k); p.oval(77, 18, 6, 6, None, k, 2); p.oval(87, 18, 6, 6, None, k, 2)
    for a in range(0, 180, 45):
        for x in (77, 87):
            p.line([(x - 5 * cos(a * pi / 180), 18 - 5 * sin(a * pi / 180)), (x + 5 * cos(a * pi / 180), 18 + 5 * sin(a * pi / 180))], k)
    p.rect(74, 25, 16, 2, k); p.rect(58, 24, 6, 40, "#a85a44"); p.rect(58, 28, 6, 3, "#fff2dc"); p.rect(58, 35, 6, 3, "#fff2dc")
    for i in range(4):
        p.oval(62 + i * 3 - i * i, 19 - i * 6, 3 + i * 1.6, 2.4 + i, "#a8b0bc"); p.oval(61 + i * 3 - i * i, 18 - i * 6, 2 + i * 1.3, 1.6 + i * .8, "#e4e8ec")
    for x, c in ((0, "#a8503a"), (16, "#c87a4a"), (32, "#a8503a")):
        brick_wall(p, x, 44, 16, 26, c, "#8a4232", 6, 4); p.poly([(x - 1, 44), (x + 17, 44), (x + 8, 32)], "#5a3a3a"); p.rect(x + 3, 50, 4, 6, "#ffe8a0"); p.rect(x + 10, 50, 4, 6, "#ffe8a0"); p.rect(x + 9, 60, 5, 10, "#4a3a34"); p.rect(x + 3, 60, 4, 6, "#d8ecf4")
    # race course with a rail
    p.sky(["#6ab84a", "#4a9a3e"], 64, 84); p.poly([(44, 72), (100, 68), (100, 80), (40, 82)], "#c89a5a")
    for x, c, j in ((58, "#5a3420", "#ff4a5a"), (76, "#8a4a24", "#ffe14a"), (92, "#3a2824", "#4ac8f0")):
        y = 70 - (x - 58) // 18
        p.oval(x, y, 6, 3, c); p.poly([(x - 4, y), (x - 8, y - 6), (x - 12, y - 4), (x - 11, y - 2), (x - 8, y - 2), (x - 5, y + 2)], c); p.line([(x - 4, y + 2), (x - 9, y + 6)], c); p.line([(x - 3, y + 2), (x - 6, y + 8)], c); p.line([(x + 4, y + 2), (x + 9, y + 5)], c); p.line([(x + 4, y + 2), (x + 6, y + 8)], c); p.line([(x + 6, y - 1), (x + 10, y + 1)], c); p.oval(x - 1, y - 5, 2.4, 2.4, j); p.oval(x - 3, y - 9, 2, 1.6, j); p.dot(x - 4, y - 8, SKIN)
    p.line([(40, 80), (100, 77)], "#ffffff")
    for x in range(44, 100, 9):
        p.line([(x, 80), (x, 84)], "#ffffff")
    # road; mint green saloon dragging a safe on a chain
    p.sky(["#6a6a78", "#4a4a5a"], 84, H); p.line([(0, 85), (100, 84)], "#d8d0c0")
    for x in range(-4, 100, 18):
        p.poly([(x, 124), (x + 10, 124), (x + 9, 127), (x - 1, 127)], "#ffffff")
    m, md, ml = "#7ae0b8", "#4aa88a", "#c0ffe4"
    p.oval(32, 117, 34, 3, "#2a2a3a"); p.poly([(1, 113), (1, 102), (4, 98), (18, 96), (24, 86), (28, 84), (46, 84), (52, 95), (62, 97), (65, 102), (64, 113)], m); p.poly([(1, 106), (65, 106), (64, 113), (1, 113)], md); p.line([(3, 99), (18, 97), (62, 98)], ml); p.poly([(20, 96), (26, 87), (34, 87), (34, 96)], "#bfe8f8"); p.poly([(37, 96), (37, 87), (45, 87), (49, 96)], "#bfe8f8"); p.rect(36, 97, 1, 14, md); p.rect(39, 99, 4, 1, "#e8f4f0"); p.rect(1, 101, 4, 4, "#fff6b0"); p.rect(62, 101, 3, 5, "#e03a3e"); p.rect(0, 109, 7, 2, "#d8dce8"); p.rect(59, 109, 8, 2, "#d8dce8")
    p.oval(29, 91, 3, 3.6, SKIN); p.d.chord((25, 86, 33, 94), 180, 360, fill="#5a3420"); p.oval(41, 91, 3, 3.6, SKIN); p.d.chord((37, 86, 45, 94), 180, 360, fill="#e8b84a"); p.rect(24, 94, 3, 2, "#ffffff")
    for x in (14, 52):
        p.oval(x, 112, 6, 6, INK); p.oval(x, 112, 3, 3, "#c4ccd8"); p.oval(x, 112, 1, 1, INK)
    for i in range(6):
        p.oval(66 + i * 2.4, 109 + i * 1.6, 1.6, 1, None, "#d8dce8")
    # steel safe blown open: smoke, sparks, notes everywhere
    p.glow(88, 100, 34, "#ff8a2e", .75); rays(p, 88, 100, "#ffd84a", 14, 24, .4, 8); rays(p, 88, 100, "#ffffff", 14, 14, .35, 14)
    p.poly([(77, 106), (100, 102), (100, 132), (78, 130)], "#5a6478"); p.poly([(80, 109), (100, 105), (100, 128), (81, 127)], "#1a1a2a"); p.poly([(77, 106), (100, 102), (100, 104), (77, 108)], "#a8b4c8"); p.poly([(77, 106), (80, 108), (81, 128), (78, 130)], "#8a96ac"); p.poly([(79, 108), (66, 114), (67, 138), (79, 129)], "#7a869c"); p.poly([(77, 111), (69, 116), (70, 133), (77, 127)], "#4a5468"); p.oval(73, 122, 3, 4, "#ffcf4a"); p.line([(73, 118), (73, 126)], "#a8701a"); p.line([(70, 122), (76, 122)], "#a8701a"); p.rect(84, 121, 12, 5, "#e8dcc0"); p.rect(86, 116, 9, 5, "#c8b890"); p.line([(84, 123), (95, 123)], "#a89870")
    p.line([(78, 132), (92, 136), (100, 138)], "#ffb04a"); p.line([(70, 140), (84, 143)], "#ffe14a")
    p.r.seed(12)
    for x, y, t in ((62, 90, 1), (72, 84, -1), (82, 78, 1), (94, 88, -1), (56, 130, 1), (47, 139, -1), (66, 144, 1), (84, 142, -1), (95, 146, 1), (36, 133, 1)):
        c, d = p.r.choice([("#e8a04a", "#a8602a"), ("#d8b0c8", "#8a5a7a"), ("#8ac0e8", "#3a6a9a")]); p.poly([(x - 5, y - 1 + t), (x + 4, y - 3 - t), (x + 5, y + 1 - t), (x - 4, y + 3 + t)], c); p.oval(x, y, 1.4, 1, d); p.line([(x - 4, y + 2 + t), (x + 4, y - t)], d)
    # fused sticks, plaster-wrapped finger... the key to the locker
    for i, x in enumerate((6, 12, 18)):
        p.rect(x, 128, 6, 19, "#e03a3e"); p.rect(x + 4, 128, 2, 19, "#a81f2e"); p.rect(x, 128, 6, 2, "#ff9a8a"); p.line([(x + 3, 128), (x + 5, 123), (17, 121)], "#e8dcc0")
    p.rect(5, 136, 20, 4, "#e8c860"); p.line([(17, 121), (24, 118), (28, 121)], "#e8dcc0"); sparkle(p, 29, 121, 4, "#ffe14a"); p.oval(29, 121, 1.4, 1.4, "#ffffff")
    return p


def bridget():
    p = Poster(154)
    p.sky(["#1a2458", "#3a4a8a", "#8a7ab0"], 0, 70)
    for _ in range(26):
        p.dot(p.r.randrange(W), p.r.randrange(30), "#c8d0f0")
    # London corner in the snow: pub-like flat, bridge, clock tower
    p.rect(74, 14, 9, 56, "#4a4470"); p.poly([(73, 14), (84, 14), (78.5, 3)], "#3a3460"); p.oval(78.5, 20, 3.4, 3.4, "#fff2b0"); p.line([(78, 20), (78, 18)], INK); p.line([(78, 20), (80, 21)], INK); p.line([(74, 14), (83, 14)], "#ffffff")
    for x in range(76, 82, 2):
        p.rect(x, 28, 1, 34, "#3a3460")
    brick_wall(p, 0, 14, 58, 70, "#a8503e", "#8a3c34", 8, 4); p.rect(0, 10, 60, 5, "#e8d8c8"); p.poly([(0, 10), (60, 10), (57, 7), (0, 6)], "#ffffff"); brick_wall(p, 86, 24, 14, 60, "#8a4a4a", "#6e3a40", 8, 4); p.rect(85, 21, 15, 4, "#ffffff")
    for x in (5, 23, 41):
        p.rect(x, 19, 12, 17, "#ffffff"); p.rect(x + 1, 20, 10, 15, "#ffd87a"); p.rect(x + 6, 20, 1, 15, "#ffffff"); p.rect(x + 1, 27, 10, 1, "#ffffff"); p.rect(x - 1, 36, 14, 2, "#ffffff")
    p.poly([(24, 21), (29, 21), (25, 34), (24, 34)], "#e8708a"); p.poly([(34, 21), (31, 21), (34, 34)], "#e8708a")
    p.rect(3, 46, 18, 38, "#e8d8c8"); p.rect(6, 49, 12, 35, "#2a4a8a"); p.rect(8, 52, 8, 10, "#ffd87a"); p.oval(15, 68, 1, 1, "#ffcf4a"); p.oval(12, 56, 3.6, 3.6, None, "#2f8a44", 2); p.dot(12, 59, "#ff3b4f")
    p.rect(28, 46, 28, 28, "#ffffff"); p.rect(30, 48, 24, 24, "#ffe49a"); p.rect(41, 48, 1, 24, "#ffffff"); p.rect(26, 74, 32, 3, "#ffffff"); pine(p, 36, 72, 20, "#2f7a44"); p.dot(35, 62, "#ff3b4f"); p.dot(38, 67, "#4ac8f0"); p.dot(33, 68, "#ffe14a"); sparkle(p, 36, 53, 1, "#ff9a2e")
    p.sky(["#e8f0ff", "#c8d4f0", "#a8b8e0"], 82, H); p.line([(0, 82), (100, 82)], "#ffffff", 2); p.shade([(4, 84), (56, 84), (70, 106), (4, 106)], "#ffe8b0", 4)
    # lamp
    p.glow(64, 28, 16, "#ffe9a0", .8); p.rect(63, 32, 2, 54, "#17142e"); p.poly([(60, 22), (68, 22), (66, 32), (62, 32)], "#fff8d0"); p.poly([(59, 22), (69, 22), (64, 17)], "#17142e"); p.line([(59, 21), (64, 16), (69, 21)], "#ffffff")
    # man in a jumper with a reindeer on it, coat open
    y = 132
    p.oval(68, y, 15, 2, "#8a98c8"); p.rect(61, 106, 6, 25, "#2a2a40"); p.rect(69, 106, 6, 25, "#23233a"); p.rect(58, 129, 9, 3, INK); p.rect(69, 129, 9, 3, INK)
    p.poly([(55, 76), (82, 76), (86, 118), (76, 120), (60, 120), (52, 118)], "#2a2a4a"); p.poly([(59, 75), (77, 75), (77, 107), (59, 107)], "#2f8a5a"); p.rect(59, 105, 18, 2, "#e8e0d0"); p.rect(59, 78, 18, 1, "#e8e0d0")
    p.oval(68, 93, 4.6, 5.6, "#8a5a34"); p.oval(64, 89, 1.8, 1.4, "#8a5a34"); p.oval(72, 89, 1.8, 1.4, "#8a5a34"); p.oval(68, 97, 2.2, 1.8, "#ff2a3e"); p.dot(66, 92, INK); p.dot(70, 92, INK); p.dot(67, 96, "#ffb0b0")
    for sx in (-1, 1):
        p.line([(68 + sx * 2, 88), (68 + sx * 5, 82)], "#ffd86a"); p.line([(68 + sx * 4, 85), (68 + sx * 7, 85)], "#ffd86a"); p.line([(68 + sx * 5, 82), (68 + sx * 3, 80)], "#ffd86a")
    p.line([(80, 80), (87, 94), (83, 106)], "#2a2a4a", 6); p.oval(83, 108, 2.6, 2.6, SKIN); p.rect(63, 71, 9, 5, "#2f8a5a"); p.oval(67, 62, 6.5, 8, SKIN); p.oval(68, 55, 8, 5, "#3a2418"); p.rect(73, 55, 3, 9, "#3a2418"); p.poly([(60, 58), (62, 52), (68, 54), (64, 58)], "#3a2418"); p.dot(63, 62, INK); p.dot(68, 62, INK); p.line([(61, 60), (64, 60)], "#3a2418"); p.line([(67, 60), (70, 60)], "#3a2418"); p.line([(63, 67), (67, 67)], "#a8483a"); p.dot(62, 66, "#a8483a"); p.dot(68, 66, "#a8483a")
    # she ran out into the snow in cardigan, big knickers and trainers
    p.oval(38, y + 2, 14, 2, "#8a98c8"); p.line([(34, 112), (32, 128)], SKIN, 6); p.line([(43, 112), (46, 128)], SKIN, 6); p.line([(36, 114), (35, 126)], "#d89a78"); p.poly([(25, 128), (36, 127), (36, 133), (24, 133)], "#ffffff"); p.poly([(43, 127), (51, 128), (54, 133), (42, 133)], "#ffffff"); p.line([(24, 133), (36, 133)], "#e8506a"); p.line([(42, 133), (54, 133)], "#e8506a")
    p.poly([(29, 98), (48, 98), (51, 112), (51, 117), (41, 118), (39, 114), (37, 118), (26, 117), (26, 112)], "#fff2e4"); p.line([(27, 117), (36, 118)], "#ff9ab0"); p.line([(42, 118), (50, 117)], "#ff9ab0"); p.line([(29, 101), (48, 101)], "#d8b8a0"); p.line([(39, 104), (39, 113)], "#e0c4b0"); p.dot(38, 101, "#ff7a9a"); p.dot(39, 101, "#ff7a9a")
    for x, yy in ((32, 105), (38, 107), (44, 105), (35, 110), (42, 110)):
        p.dot(x, yy, "#e8b0a8")
    c, cd = "#d85a86", "#a83a66"
    p.poly([(28, 78), (48, 78), (50, 100), (44, 104), (40, 88), (37, 88), (34, 104), (26, 102)], c); p.poly([(33, 78), (45, 78), (43, 99), (35, 99)], "#fff6ea"); p.poly([(45, 78), (48, 78), (50, 100), (44, 104)], cd); p.line([(47, 81), (53, 88), (59, 84)], cd, 5); p.oval(60, 83, 2.6, 2.6, SKIN); p.line([(29, 81), (21, 91), (28, 97)], c, 5); p.oval(29, 97, 2.6, 2.6, SKIN)
    h = "#e8b858"
    p.oval(37, 65, 9, 10, h); p.poly([(28, 64), (45, 66), (44, 78), (27, 79)], h); p.oval(40, 66, 6, 7.5, SKIN); p.poly([(33, 66), (35, 58), (44, 57), (46, 62), (39, 62)], h); p.line([(30, 66), (30, 76)], "#c8903a"); p.line([(33, 70), (33, 78)], "#c8903a"); p.dot(40, 66, INK); p.dot(44, 66, INK); p.oval(41, 70, 1.4, 1, "#ff9a9a"); p.line([(42, 71), (45, 70)], "#e0304a")
    # diary with a heart, wine, scales, spoon of blue soup
    p.poly([(2, 136), (22, 132), (26, 146), (5, 150)], "#a82a4a"); p.poly([(22, 132), (24, 133), (28, 146), (26, 147)], "#fff6ea"); p.oval(11, 139, 2, 2, "#ffc0d0"); p.oval(15, 138, 2, 2, "#ffc0d0"); p.poly([(9, 140), (17, 139), (14, 145)], "#ffc0d0"); p.line([(6, 134), (9, 149)], "#7a1a34"); p.line([(24, 130), (30, 140)], "#3a7ac8", 2)
    p.poly([(36, 124), (46, 124), (45, 133), (41, 136), (37, 133)], "#e8f4ff") ; p.poly([(37, 128), (45, 128), (44, 133), (41, 135), (38, 133)], "#a81f3e"); p.rect(41, 136, 1, 10, "#e8f4ff"); p.rect(37, 146, 9, 2, "#e8f4ff")
    p.rect(54, 138, 22, 10, "#4a9ab0"); p.rect(54, 138, 22, 2, "#a8e0ec"); p.d.chord((59, 134, 71, 146), 180, 360, fill="#ffffff"); p.line([(65, 140), (68, 136)], "#e03a3e"); p.dot(61, 138, INK); p.dot(65, 135, INK)
    p.oval(88, 136, 11, 3, "#ffffff"); p.d.chord((77, 126, 99, 149), 0, 180, fill="#e8ecf8"); p.oval(88, 136, 9, 2.4, "#2a7af0"); p.dot(85, 136, "#a8d8ff"); p.line([(90, 136), (93, 135)], "#a8d8ff"); p.rect(83, 148, 10, 2, "#c0c8e0"); p.line([(91, 134), (98, 124)], "#c4ccd8", 2)
    for x, yy in ((84, 130), (89, 128)):
        p.line([(x, yy), (x + 2, yy - 3), (x, yy - 6)], "#ffffff")
    for _ in range(70):
        p.dot(p.r.randrange(W), p.r.randrange(130), "#ffffff")
    return p


def oceans():
    p = Poster(155)
    p.sky(["#0a0a2a", "#2a1a5a", "#7a2a7a", "#e85a6a"], 0, 72); p.stars(36, 40)
    # hotels along the boulevard
    p.r.seed(11)
    p.poly([(0, 74), (0, 30), (6, 26), (12, 30), (12, 74)], "#3a1f6a"); p.poly([(78, 74), (90, 34), (100, 62), (100, 74)], "#2a1a4a"); p.line([(90, 34), (90, 0)], "#d8f0ff"); p.line([(90, 34), (78, 74)], "#7a5ab8")
    p.poly([(22, 74), (22, 34), (34, 28), (34, 24), (66, 24), (66, 28), (78, 34), (78, 74)], "#5a3a7a"); p.poly([(34, 24), (66, 24), (62, 18), (38, 18)], "#8a5aa0"); p.rect(47, 10, 6, 8, "#8a5aa0"); p.poly([(46, 10), (54, 10), (50, 4)], "#ffcf4a"); p.line([(50, 24), (50, 74)], "#3a2458")
    for y in range(28, 72, 4):
        for x in range(24, 77, 3):
            if y > 34 or 34 < x < 66:
                if p.r.random() < .75:
                    p.rect(x, y, 2, 2, "#ffd86a" if p.r.random() < .8 else "#fff6d0")
    for y in range(32, 72, 5):
        for x in (2, 5, 8):
            p.rect(x, y, 2, 2, "#ff7ab0")
    p.line([(0, 30), (6, 26), (12, 30)], "#ff5fb0")
    # dancing fountains
    p.sky(["#3a4ab8", "#1a2a7a", "#0c1448"], 74, 112); ripples(p, 78, 110, "#ffd86a", 26); ripples(p, 78, 110, "#7a9af8", 20)
    for i, x in enumerate(range(6, 100, 8)):
        h = 26 + round(20 * abs(cos((x - 50) / 30))); y = 88
        p.line([(x, y), (x, y - h)], "#a8d8ff", 3); p.line([(x, y), (x, y - h)], "#ffffff"); p.oval(x, y - h, 3, 3, "#d8f0ff"); p.d.arc((x - 6, y - h, x, y - h + 18), 180, 320, fill="#a8d8ff"); p.d.arc((x, y - h, x + 6, y - h + 18), 220, 360, fill="#a8d8ff"); p.oval(x, y, 4, 1.4, "#ffffff")
        for _ in range(4):
            p.dot(x + p.r.randrange(-5, 6), y - p.r.randrange(4, h), "#ffffff")
    # eleven men lean on the balustrade, seen from behind
    p.rect(0, 118, W, 32, "#1a1028")
    coats = ["#17121f", "#5a2a34", "#23233e", "#3a3a4a", "#17121f", "#8a8a96", "#2a1f3a", "#4a3a2a", "#17121f", "#2a3a4a", "#6a5a7a"]
    hairs = ["#3a2418", "#c89a4a", "#1a1014", "#8a8a92", "#5a3a24", "#1a1014", "#a8602e", "#e0dce0", "#1a1014", "#6a4a2a", "#1a1014"]
    hs = [30, 26, 32, 25, 33, 34, 28, 26, 31, 18, 29]
    skins = [SKIN, SKIN, "#7a4a30", SKIN, SKIN, SKIN, SKIN, "#e8b898", "#6a3e28", "#e8c090", SKIN]
    for i in range(11):
        x, h, c = 5 + i * 9, hs[i], coats[i]; y = 122
        p.poly([(x - 5, y), (x - 5, y - h + 12), (x - 2, y - h + 9), (x + 2, y - h + 9), (x + 5, y - h + 12), (x + 5, y)], c); p.line([(x - 5, y - h + 12), (x - 2, y - h + 9)], "#ff9a7a"); p.line([(x + 5, y - h + 12), (x + 5, y)], "#0c0814"); p.rect(x - 1, y - h + 6, 3, 4, skins[i]); p.oval(x, y - h + 3, 3.2, 4, hairs[i]); p.dot(x - 4, y - h + 4, skins[i]); p.dot(x + 4, y - h + 4, skins[i]); p.line([(x, y - h + 14), (x, y)], "#0c0814")
    p.rect(0, 118, W, 3, "#e8d0b8"); p.rect(0, 121, W, 1, "#a88a8a")
    for x in range(2, 100, 7):
        p.rect(x, 122, 3, 7, "#c8a8a8"); p.rect(x + 2, 122, 1, 7, "#8a6a7a")
    p.rect(0, 128, W, 2, "#e8d0b8")
    # green table: chips, cards, dice, bundle of cash, vault wheel
    p.rect(0, 130, W, 20, "#1f7a4a"); p.rect(0, 130, W, 2, "#8a4a24"); p.shade([(0, 132), (100, 132), (100, 150), (0, 150)], "#2f9a5a", 5)
    for i, (x, r) in enumerate(((13, "#e03a4a"), (24, INK), (35, "#e03a4a"))):
        y = 137 + abs(i - 1); p.rect(x - 5, y - 4, 11, 16, "#ffffff"); p.rect(x + 5, y - 4, 1, 16, "#b8b0c0"); p.rect(x - 4, y - 3, 1, 3, r)
        if r == INK:
            p.oval(x - 2, y + 4, 2, 2, r); p.oval(x + 2, y + 4, 2, 2, r); p.poly([(x - 4, y + 3), (x + 4, y + 3), (x, y - 1)], r); p.rect(x, y + 5, 1, 4, r)
        else:
            p.oval(x - 2, y + 2, 2, 2, r); p.oval(x + 2, y + 2, 2, 2, r); p.poly([(x - 4, y + 3), (x + 4, y + 3), (x, y + 8)], r)
    for x, n, c in ((50, 5, "#e03a4a"), (61, 7, "#3a7af0"), (72, 4, "#17121f")):
        for i in range(n):
            y = 147 - i * 2; p.oval(x, y, 5, 2, c); p.dot(x - 3, y + 1, "#ffffff"); p.dot(x, y + 2, "#ffffff"); p.dot(x + 3, y + 1, "#ffffff")
        p.oval(x, 147 - n * 2, 5, 2, "#ffffff"); p.oval(x, 147 - n * 2, 3, 1, c)
    for x, y in ((83, 138), (93, 144)):
        p.rect(x - 4, y - 4, 9, 9, "#ffffff"); p.rect(x + 4, y - 4, 1, 9, "#b8b0c8"); p.rect(x - 4, y + 4, 9, 1, "#b8b0c8")
        for dx, dy in ((-2, -2), (2, -2), (0, 0), (-2, 2), (2, 2)):
            p.dot(x + dx, y + dy, "#e03a4a")
    return p




def love_actually():
    p = Poster(157)
    p.sky(["#141a44", "#2a3a72"], 0, 40)
    # brick front with a brightly lit doorway and Christmas lights
    brick_wall(p, 0, 0, W, 112, "#8a4a4e", "#6e3840", 8, 4)
    p.rect(4, 12, 22, 32, "#ffffff"); p.rect(6, 14, 18, 28, "#ffd87a"); p.rect(14, 14, 2, 28, "#ffffff"); p.rect(6, 27, 18, 2, "#ffffff"); p.rect(2, 44, 26, 3, "#ffffff"); pine(p, 11, 42, 17, "#2f7a44"); p.dot(10, 34, "#ff3b4f"); p.dot(13, 38, "#4ac8f0"); p.dot(8, 39, "#ffe14a")
    p.rect(35, 8, 46, 104, "#f4ecdc"); p.poly([(33, 10), (83, 10), (58, 0)], "#f4ecdc"); p.line([(36, 10), (80, 10)], "#c8b8a4"); p.rect(40, 14, 36, 98, "#ffe8a8"); p.shade([(40, 14), (76, 14), (76, 112), (40, 112)], "#ffd070", 6); p.poly([(40, 14), (48, 20), (48, 112), (40, 112)], "#c8283e"); p.rect(42, 26, 4, 24, "#a81f32"); p.rect(42, 58, 4, 34, "#a81f32"); p.oval(47, 62, 1, 1, "#ffcf4a"); p.line([(50, 104), (50, 60), (76, 46)], "#c89a5a", 2)
    for x in range(54, 76, 5):
        p.line([(x, 58 - (x - 50) // 2), (x, 80)], "#e8c080")
    for i in range(24):
        x = i * 4.4; y = 6 + 4 * abs(sin(i * .6)); p.oval(x, y, 1.2, 1.4, ["#ff3b4f", "#ffe14a", "#3fdc7a", "#4ac8f0"][i % 4])
    p.oval(90, 34, 7, 7, None, "#2f8a44", 4); p.poly([(86, 42), (94, 42), (92, 38), (88, 38)], "#e03a4a")
    for a in range(0, 360, 60):
        p.dot(round(90 + 6 * cos(a * pi / 180)), round(34 + 6 * sin(a * pi / 180)), "#ff3b4f")
    p.sky(["#d8e0f4", "#a8b8e0", "#8a98c8"], 110, H); p.poly([(40, 112), (76, 112), (92, 150), (26, 150)], "#ffe8b0"); p.shade([(40, 112), (76, 112), (92, 150), (26, 150)], "#fff8e0", 6); p.rect(36, 110, 44, 3, "#ffffff")
    # woman in the doorway, hands on her heart
    figure(p, 62, 113, 1.02, "#e87a5a", "#4a6a9a", "#d8a04a", la=(-2, -27), ra=(3, -26), shade="#c85a40"); p.poly([(55, 68), (57, 68), (57, 82), (54, 82)], "#d8a04a"); p.poly([(67, 68), (69, 68), (70, 82), (67, 82)], "#d8a04a")
    # silent wooer from behind with the big cards
    figure(p, 24, 142, 1.36, "#3a4256", "#2a2a3e", "#5a3a24", la=(8, -26), ra=(20, -27), shade="#2a3042", back=True)
    p.rect(18, 90, 12, 6, "#c83a4a"); p.poly([(18, 95), (22, 95), (21, 112), (17, 112)], "#c83a4a"); p.line([(17, 110), (21, 110)], "#ffffff"); p.oval(17, 86, 1.6, 2, SKIN); p.oval(31, 86, 1.6, 2, SKIN)
    p.poly([(33, 92), (60, 88), (63, 112), (36, 116)], "#c8c0b8"); p.poly([(32, 90), (59, 86), (62, 110), (35, 114)], "#ffffff"); p.oval(44, 97, 5, 4.6, "#e8283e"); p.oval(51, 96, 5, 4.6, "#e8283e"); p.poly([(39, 99), (56, 97), (49, 108)], "#e8283e"); p.oval(43, 95, 1.6, 1.4, "#ffa0a8"); p.oval(34, 104, 2.6, 2.4, SKIN); p.oval(60, 100, 2.4, 2.4, SKIN)
    # cassette player on the step
    p.rect(66, 118, 22, 12, "#3a3a4a"); p.rect(66, 118, 22, 2, "#7a7a92"); p.oval(71, 125, 3.6, 3.6, "#8a92a4"); p.oval(83, 125, 3.6, 3.6, "#8a92a4"); p.oval(71, 125, 1.6, 1.6, INK); p.oval(83, 125, 1.6, 1.6, INK); p.rect(75, 121, 5, 3, "#ffe49a"); p.d.arc((69, 112, 85, 124), 180, 360, fill="#7a7a92"); note(p, 90, 116, "#e03a4a"); note(p, 82, 110, "#c83a7a")
    # lobster and octopus from the school nativity play
    r, rd = "#e8402e", "#a8281e"
    p.poly([(41, 150), (43, 132), (57, 132), (59, 150)], r)
    for y in range(136, 150, 4):
        p.line([(43, y), (57, y)], rd)
    p.line([(44, 134), (34, 134), (32, 128)], r, 3); p.line([(56, 134), (66, 136), (68, 130)], r, 3); p.oval(31, 125, 4, 5, r); p.poly([(30, 119), (33, 119), (31, 125)], "#d8e0f4"); p.oval(69, 128, 4, 5, r); p.poly([(68, 122), (71, 122), (69, 128)], "#ffe8b0"); p.oval(50, 126, 8, 8, r); p.oval(50, 128, 5, 5, SKIN); p.dot(48, 128, INK); p.dot(52, 128, INK); p.line([(49, 131), (51, 131)], "#a8483a"); p.line([(46, 119), (43, 114), (38, 113)], rd); p.line([(54, 119), (57, 114), (62, 113)], rd); p.oval(46, 119, 1.4, 1.4, "#ffffff"); p.oval(54, 119, 1.4, 1.4, "#ffffff"); p.dot(46, 119, INK); p.dot(54, 119, INK)
    o, od = "#8a5ad8", "#5a34a0"
    for i, x in enumerate((76, 81, 87, 93, 98)):
        p.line([(87, 143), (x, 146), (x - 2 + i, 150)], o, 3); p.dot(x, 147, "#e0c8ff")
    p.oval(87, 137, 9, 9, o); p.oval(87, 140, 5, 5, SKIN); p.dot(85, 140, INK); p.dot(89, 140, INK); p.line([(86, 143), (88, 143)], "#a8483a"); p.oval(83, 131, 1.6, 1.6, "#ffffff"); p.oval(91, 131, 1.6, 1.6, "#ffffff"); p.dot(83, 131, INK); p.dot(91, 131, INK)
    for _ in range(60):
        x, y = p.r.randrange(W), p.r.randrange(H)
        if not (32 < x < 63 and 60 < y < 114):
            p.dot(x, y, "#ffffff")
    return p


def surprise():
    p = Poster(158)
    p.rect(0, 0, W, H, "#1a0a3a")
    # time tunnel, pink and violet, with clocks adrift
    for i in range(15, 0, -1):
        c = ["#3a1a7a", "#7a2aa8", "#d83aa0", "#5a2a9a"][i % 4]; r = i * 7
        p.oval(50 + 6 * sin(i * .7), 60 + 4 * cos(i * .6), r, r * 1.15, c)
    for a in range(0, 360, 15):
        x, y = 50 + 12 * cos(a * pi / 180), 60 + 12 * sin(a * pi / 180); p.line([(x, y), (x + 80 * cos((a + 24) * pi / 180), y + 80 * sin((a + 24) * pi / 180))], "#ff8ad8" if a % 30 else "#8a7aff")
    p.glow(50, 60, 34, "#ffd8f4", .95); p.oval(50, 60, 10, 11, "#ffffff"); p.stars(50, H)
    def clock(x, y, r, m):
        p.oval(x, y, r, r, "#ffcf4a"); p.oval(x, y, r - 2, r - 2, "#fff6e4"); p.line([(x, y), (x + m[0], y + m[1])], INK); p.line([(x, y), (x + m[2], y + m[3])], INK)
        for a in range(0, 360, 90):
            p.dot(round(x + (r - 3) * cos(a * pi / 180)), round(y + (r - 3) * sin(a * pi / 180)), "#a83a7a")
    clock(86, 62, 8, (0, -5, 3, 2)); clock(12, 52, 6, (3, -1, 0, -3)); clock(32, 56, 4, (0, -2, 1, 0))
    # ship: saucer, slim neck, two engines ending in fluffy bows
    s, sd = "#e8e4f8", "#a8a0d0"
    p.line([(28, 22), (38, 34)], sd, 4); p.poly([(30, 32), (56, 30), (58, 34), (54, 38), (32, 38)], s); p.line([(32, 37), (54, 37)], sd); p.line([(46, 31), (52, 22)], sd, 2); p.rect(44, 18, 26, 4, "#ff8ac8"); p.rect(44, 21, 26, 1, "#c84a92"); p.oval(44, 20, 2, 2, "#8af0ff"); p.oval(24, 18, 22, 5, sd); p.oval(24, 17, 22, 4, s); p.oval(24, 13, 7, 3, "#ff8ac8")
    for x in range(6, 44, 5):
        p.dot(x, 18, "#ffe14a")
    p.poly([(70, 20), (77, 14), (77, 26)], "#ff5fb0"); p.poly([(70, 20), (63, 14), (63, 17)], "#ff5fb0")
    # yellow space taxi racing past
    p.poly([(72, 88 - 50), (76, 34), (92, 34), (98, 40), (96, 44), (74, 44)], "#ffd23f"); p.poly([(78, 35), (82, 30), (89, 30), (92, 35)], "#9ae8ff"); p.rect(83, 27, 5, 3, "#fff6dc")
    for x in range(75, 96, 4):
        p.rect(x, 40, 2, 2, INK)
    p.poly([(72, 38), (64, 41), (73, 43)], "#ff8a2e")
    # knight and cowboy, met on the way
    p.oval(12, 82, 6, 8, "#8a92a4"); p.poly([(5, 78), (19, 78), (19, 82), (5, 82)], "#5a647a"); p.rect(7, 80, 11, 1, INK); p.line([(12, 74), (12, 70), (6, 66)], "#e03a4a", 3); p.line([(12, 84), (12, 89)], "#5a647a"); p.poly([(4, 92), (6, 88), (18, 88), (20, 92)], "#6a7288")
    p.oval(88, 84, 5, 6, SKIN); p.oval(88, 79, 11, 2, "#8a5a34"); p.poly([(82, 79), (83, 72), (88, 74), (93, 72), (94, 79)], "#8a5a34"); p.rect(82, 77, 13, 1, "#e03a4a"); p.poly([(82, 86), (94, 86), (88, 93)], "#e03a4a"); p.dot(86, 83, INK); p.dot(90, 83, INK)
    # flying sofa in plush pink with the three heroes
    c, cd, cl = "#f04a9a", "#a82a70", "#ff9ad0"
    p.glow(50, 132, 44, "#8af0ff", .7, .4); p.oval(20, 138, 5, 3, "#8af0ff"); p.oval(80, 138, 5, 3, "#8af0ff"); p.poly([(16, 138), (24, 138), (20, 150)], "#d8ffff"); p.poly([(76, 138), (84, 138), (80, 150)], "#d8ffff")
    p.poly([(12, 100), (18, 92), (34, 90), (50, 87), (66, 90), (82, 92), (88, 100), (88, 126), (12, 126)], c); p.line([(12, 100), (18, 92), (34, 90), (50, 87), (66, 90), (82, 92), (88, 100)], "#ffcf4a", 2)
    for x in range(22, 82, 9):
        for y in (96, 104):
            p.dot(x + (y == 104) * 4, y, cd); p.dot(x + (y == 104) * 4 + 1, y, cl)
    uniforms = (("#ff8ac0", "#d85a98", "#3a2418"), ("#ffe04a", "#d8a82e", "#1a1014"), ("#7ad8ff", "#4aa0d8", "#e8b84a"))
    for (x, y), (u, ud, h) in zip(((27, 100), (50, 97), (73, 100)), uniforms):
        p.poly([(x - 8, y + 8), (x + 8, y + 8), (x + 8, y + 28), (x - 8, y + 28)], u); p.poly([(x + 4, y + 8), (x + 8, y + 8), (x + 8, y + 28), (x + 5, y + 28)], ud); p.rect(x - 8, y + 8, 17, 3, "#3a1a5a"); p.poly([(x - 5, y + 13), (x - 2, y + 13), (x - 3.5, y + 17)], "#ffffff"); p.dot(x - 4, y + 12, "#ffffff"); p.dot(x - 2, y + 12, "#ffffff"); p.oval(x, y - 1, 7, 8, h); p.oval(x, y + 1, 5.4, 6.5, SKIN); p.poly([(x - 6, y - 2), (x - 5, y - 7), (x + 5, y - 7), (x + 6, y - 2), (x + 2, y - 4), (x - 3, y - 4)], h); p.dot(x - 2, y + 1, INK); p.dot(x + 3, y + 1, INK); p.dot(x - 4, y + 3, "#ff8a9a"); p.dot(x + 4, y + 3, "#ff8a9a"); p.line([(x - 1, y + 5), (x + 2, y + 5)], "#d83a5a")
    # middle one with pointed ears and raised brows
    p.poly([(44, 99), (41, 91), (46, 95)], SKIN); p.poly([(56, 99), (59, 91), (54, 95)], SKIN); p.line([(46, 95), (49, 97)], INK); p.line([(51, 97), (55, 95)], INK)
    # captain's coiffure and a mechanic's beard
    p.oval(73, 94, 7, 3, "#e8b84a"); p.oval(77, 91, 3, 2.4, "#ffe08a"); p.poly([(22, 104), (32, 104), (30, 109), (24, 109)], "#3a2418"); p.line([(26, 105), (29, 105)], "#d83a5a")
    p.line([(20, 110), (13, 104), (12, 94)], "#ff8ac0", 4); p.oval(12, 92, 2.6, 2.6, SKIN); p.line([(80, 110), (90, 106), (94, 98)], "#4aa0d8", 4); p.oval(94, 96, 2.4, 2.4, SKIN); p.line([(94, 96), (98, 98)], SKIN, 2)
    p.poly([(10, 124), (90, 124), (92, 134), (8, 134)], cl); p.line([(37, 124), (37, 134)], cd); p.line([(63, 124), (63, 134)], cd); p.rect(8, 133, 84, 5, cd); p.oval(10, 114, 7, 6, c); p.rect(4, 114, 13, 22, c); p.oval(90, 114, 7, 6, c); p.rect(84, 114, 13, 22, c); p.oval(10, 114, 4, 3.4, cl); p.oval(90, 114, 4, 3.4, cl)
    for x in range(8, 94, 4):
        p.line([(x, 138), (x, 141)], "#ffcf4a")
    # slice... or rather a whole cream cake with raspberries on the middle lap
    p.oval(50, 126, 14, 3, "#ffffff"); p.rect(39, 117, 23, 8, "#fff6d8"); p.oval(50, 125, 11.5, 2.4, "#fff6d8"); p.line([(39, 121), (61, 121)], "#e8a83a"); p.rect(39, 123, 23, 2, "#d89a4a"); p.oval(50, 117, 11.5, 2.6, "#ffffff")
    for x in (42, 47, 52, 57):
        p.oval(x, 115, 1.6, 1.6, "#f03a5a")
    p.line([(36, 113), (41, 118)], ud, 3); p.oval(38, 121, 2, 2, SKIN); p.oval(63, 121, 2, 2, SKIN)
    return p


def rabbit_without_ears():  # Keinohrhasen
    p = Poster(159)
    # nursery school room with children's drawings
    p.rect(0, 0, W, 98, "#ffe49a"); p.shade([(0, 0), (100, 0), (100, 98), (0, 98)], "#ffd87a", 5); p.rect(0, 74, W, 24, "#8ad0c0"); p.rect(0, 72, W, 2, "#ffffff")
    for x in range(4, 100, 12):
        p.rect(x, 74, 1, 24, "#6ab8a8")
    for i, x in enumerate(range(4, 100, 9)):   # bunting and hand prints
        p.poly([(x - 4, 2 + abs(5 - i) * -1 + 5), (x + 4, 2 + abs(5 - i) * -1 + 5), (x, 13 - abs(5 - i))], ["#ff5a6a", "#4ab8f0", "#5cc86a", "#ffa03a"][i % 4])
    p.rect(5, 18, 26, 30, "#ffffff"); p.oval(26, 23, 3, 3, "#ffd23f"); p.line([(6, 43), (30, 43)], "#5cc84a", 2); p.rect(9, 34, 9, 9, "#ff8a7a"); p.poly([(7, 34), (20, 34), (13, 27)], "#a85ae0"); p.oval(25, 34, 2, 2, "#ffc89a"); p.line([(25, 36), (25, 41)], "#3a7ae0"); p.line([(22, 38), (28, 38)], "#3a7ae0"); p.dot(18, 18, "#e03a4a"); p.dot(7, 19, "#e03a4a"); p.dot(29, 19, "#e03a4a")
    # tower with antenna and city bear on the second drawing: Berlin
    p.rect(68, 16, 27, 32, "#ffffff"); p.line([(82, 45), (82, 20)], "#5a6a9a", 2); p.oval(82, 29, 4, 4, "#5a6a9a"); p.rect(70, 36, 6, 10, "#ffb84a"); p.rect(88, 34, 5, 12, "#ff7ab0"); p.line([(69, 46), (94, 46)], "#5a5a6a"); p.oval(72, 22, 3, 2, "#a8d8ff"); p.oval(90, 24, 3, 2, "#a8d8ff"); p.dot(82, 17, "#e03a4a")
    for x, y, c in ((8, 60, "#5cc86a"), (90, 60, "#a85ae0")):
        p.oval(x, y, 3, 3, c)
        for a in (-160, -125, -95, -65, -20):
            p.line([(x, y), (x + 6 * cos(a * pi / 180), y + 6 * sin(a * pi / 180))], c, 2)
    # row of coat hooks with tiny things
    p.rect(38, 24, 24, 3, "#c88a5a")
    for x, c in ((41, "#e03a4a"), (49, "#3a7ae0"), (57, "#ffa03a")):
        p.line([(x, 27), (x, 30)], "#8a5a34"); p.poly([(x - 3, 30), (x + 3, 30), (x + 4, 42), (x - 4, 42)], c); p.rect(x - 1, 33, 3, 3, "#ffffff")
    # floor and rug
    p.sky(["#d8965a", "#b8703a"], 98, H); p.line([(0, 98), (100, 98)], "#ffffff", 2)
    for i in range(7):
        p.line([(i * 16, 100), (i * 22 - 20, 150)], "#a8602e")
    p.oval(50, 132, 47, 16, "#4a9ad8"); p.oval(50, 132, 41, 13, "#ff8a5a"); p.oval(50, 132, 34, 10, "#ffe06a")
    # hand-sewn cuddly rabbit whose head is simply round on top
    b, bd, bl = "#c8b8a8", "#9a8878", "#ece0d2"
    p.oval(74, 124, 5, 5, "#ffffff"); p.oval(36, 128, 10, 8, b); p.oval(64, 128, 10, 8, b); p.oval(50, 112, 20, 21, b); p.shade([(62, 96), (72, 104), (71, 126), (58, 130)], bd, 7); p.oval(49, 116, 12, 14, bl); p.oval(32, 129, 5, 5.6, bl); p.oval(68, 129, 5, 5.6, bl)
    for x, y in ((32, 131), (68, 131)):
        p.oval(x, y, 2, 1.6, "#ff9ab0")
        for dx in (-3, 0, 3):
            p.dot(x + dx, y - 4, "#ff9ab0")
    p.line([(33, 102), (22, 110), (20, 118)], b, 8); p.line([(67, 102), (78, 98), (82, 88)], b, 8); p.oval(20, 119, 4, 4, bl); p.oval(83, 86, 4, 4, bl)
    p.oval(50, 74, 23, 20, b); p.shade([(64, 60), (74, 70), (70, 88), (60, 92)], bd, 7); p.oval(50, 82, 12, 9, bl)
    for x in (39, 61):                              # seams where ears ought to be
        slope = 1 if x > 50 else -1
        p.line([(x - 6, 60 - slope * 2), (x + 6, 60 + slope * 2)], "#6a4a3a")
        for dx in (-5, -2, 1, 4):
            yy = 60 + round(slope * dx / 3); p.line([(x + dx, yy - 2), (x + dx, yy + 2)], "#e03a4a")
    p.oval(41, 73, 4, 4, "#2a1a1a"); p.oval(40, 72, 1.6, 1.6, "#ffffff"); p.dot(43, 75, "#ffffff"); p.oval(60, 73, 4, 4, "#3a7ab8"); p.oval(60, 73, 2.4, 2.4, "#8ac8f0"); p.dot(59, 72, INK); p.dot(61, 74, INK); p.dot(61, 72, INK); p.dot(59, 74, INK)
    p.poly([(46, 77), (54, 77), (50, 81)], "#ff7a9a"); p.line([(50, 81), (50, 84)], "#6a4a3a"); p.line([(50, 84), (45, 87)], "#6a4a3a"); p.line([(50, 84), (55, 87)], "#6a4a3a"); p.rect(47, 85, 3, 5, "#ffffff"); p.rect(51, 85, 3, 5, "#ffffff"); p.dot(48, 89, "#d8d0d8")
    for d in (-1, 1):
        for y in (80, 83, 86):
            p.line([(50 + d * 14, y), (50 + d * 26, y - 3 + (y - 80))], "#6a4a3a")
    p.poly([(56, 104), (64, 102), (66, 111), (58, 113)], "#e8604a"); p.dot(58, 106, "#ffffff"); p.dot(62, 105, "#ffffff"); p.dot(60, 109, "#ffffff"); p.dot(64, 109, "#ffffff"); p.line([(50, 104), (50, 126)], bd)
    for y in range(105, 126, 4):
        p.line([(48, y), (52, y)], bd)
    p.poly([(43, 93), (50, 96), (43, 101)], "#e03a4a"); p.poly([(57, 93), (50, 96), (57, 101)], "#e03a4a"); p.rect(48, 95, 4, 4, "#a81f34")
    # sewing kit; the reporter's camera with flash; press magazine
    p.rect(3, 134, 9, 13, "#e8c89a"); p.rect(4, 136, 7, 9, "#e03a4a")
    for y in (138, 141, 144):
        p.line([(4, y), (10, y - 1)], "#a81f34")
    p.line([(10, 136), (17, 143), (24, 141), (27, 134)], "#e03a4a"); p.line([(26, 133), (31, 146)], "#f8fcff"); p.line([(27, 133), (32, 146)], "#8a92a4"); p.oval(43, 146, 3, 2.6, None, "#e8503a", 2); p.oval(43, 139, 3, 2.6, None, "#e8503a", 2); p.poly([(45, 145), (47, 142), (60, 137), (59, 139)], "#e8f0f8"); p.poly([(45, 140), (47, 143), (60, 147), (59, 145)], "#a8b4c8"); p.dot(49, 142, INK)
    p.rect(66, 134, 28, 16, "#2a2a38"); p.rect(66, 134, 28, 2, "#5a5a72"); p.rect(74, 129, 12, 6, "#2a2a38"); p.rect(76, 131, 8, 3, "#fff6b0"); p.oval(80, 143, 8, 8, "#5a5a72"); p.oval(80, 143, 6, 6, "#17121f"); p.oval(80, 143, 4, 4, "#3a5ab8"); p.oval(78, 141, 1.6, 1.4, "#c8e8ff"); p.rect(68, 137, 3, 2, "#e03a4a"); p.rect(88, 131, 4, 3, "#8a92a4"); sparkle(p, 80, 127, 5, "#ffffff"); sparkle(p, 88, 125, 2, "#ffe14a")
    return p


def greatest_showman():
    p = Poster(160)
    # inside the big top: striped canvas running to the mast
    p.rect(0, 0, W, H, "#5a1030")
    for i in range(-9, 10):
        p.poly([(50, -14), (50 + i * 14 - 7, 78), (50 + i * 14, 78)], "#8a1838"); p.poly([(50, -14), (50 + i * 14, 78), (50 + i * 14 + 7, 78)], "#b8603a")
    p.shade([(0, 0), (100, 0), (100, 16), (0, 16)], "#5a1030", 8); p.shade([(0, 30), (30, 0), (0, 0)], "#3a0a28", 9); p.shade([(100, 30), (70, 0), (100, 0)], "#3a0a28", 9); p.shade([(0, 46), (100, 46), (100, 78), (0, 78)], "#5a1030", 5)
    for s0 in (0, 50):                       # garlands of bulbs
        for i in range(13):
            x = s0 + i * 50 / 12; y = 30 + 13 * sin(i * pi / 12); p.dot(x, y, "#fff6c0"); p.dot(x, y + 1, "#ffcf4a")
    # tiers full of people
    p.poly([(0, 66), (50, 74), (100, 66), (100, 108), (0, 108)], "#2a0a2a"); p.r.seed(15)
    for y in range(70, 104, 5):
        for x in range((y // 5 % 2) * 2, 100, 5):
            if y > 66 + 8 * (1 - abs(x - 50) / 50) + 2:
                p.oval(x, y, 1.6, 1.8, p.r.choice(["#8a4a5a", "#6a3a5a", "#a86a5a", "#4a2a4a", "#c88a6a"])); p.rect(x - 2, y + 2, 5, 2, p.r.choice(["#4a1a4a", "#5a2a3a", "#3a1a4a"]))
    # crossing spotlights
    p.shade([(0, 20), (4, 16), (72, 122), (40, 126)], "#ffd890", 2); p.shade([(100, 20), (96, 16), (28, 122), (60, 126)], "#ffd890", 2); p.oval(2, 18, 4, 4, "#fff8d8"); p.oval(98, 18, 4, 4, "#fff8d8")
    # ring
    p.sky(["#e8b060", "#c8803a", "#8a4a24"], 106, H); p.oval(50, 128, 58, 20, "#c8203e"); p.oval(50, 126, 58, 20, "#ffcf4a"); p.oval(50, 126, 54, 17, "#e8b060"); p.glow(50, 124, 44, "#fff2b8", .9, .4)
    # trapeze: woman with pink hair flying towards a man's outstretched hand
    p.line([(18, -2), (34, 22)], "#ffe8c0"); p.line([(26, -2), (42, 20)], "#ffe8c0"); p.line([(33, 23), (43, 20)], "#ffffff", 2)
    v, vd = "#8a4ae0", "#5a2aa8"
    p.line([(38, 21), (40, 30)], "#a86a44", 2); p.line([(35, 22), (37, 31)], "#a86a44", 2); p.poly([(36, 32), (43, 31), (44, 42), (37, 43)], v); p.poly([(36, 41), (45, 40), (48, 47), (33, 48)], "#c89aff"); p.line([(40, 45), (30, 52), (20, 50)], "#a86a44", 3); p.line([(42, 45), (34, 56), (24, 58)], "#a86a44", 3); p.oval(41, 28, 3, 3.6, "#a86a44"); p.poly([(37, 27), (39, 23), (44, 24), (43, 27), (38, 31), (30, 34), (33, 29)], "#ff6ac0"); p.line([(43, 34), (51, 30)], "#a86a44", 2)
    p.line([(82, -2), (66, 14)], "#ffe8c0"); p.line([(90, -2), (74, 16)], "#ffe8c0"); p.line([(65, 14), (75, 17)], "#ffffff", 2); p.line([(68, 15), (72, 27)], "#2a2a4e", 4); p.line([(74, 16), (73, 28)], "#2a2a4e", 4); p.poly([(68, 26), (77, 27), (72, 41), (66, 39)], "#ffffff"); p.poly([(69, 27), (72, 28), (69, 40), (66, 39)], "#d8303e"); p.oval(66, 43, 3, 3.4, SKIN); p.oval(65, 45, 3.4, 2.4, "#5a3a24"); p.line([(67, 38), (60, 34), (54, 30)], "#ffffff", 3); p.oval(53, 30, 1.6, 1.6, SKIN); sparkle(p, 52, 27, 3, "#ffffff")
    # elephant rearing up with plumes and star blanket
    g, gd = "#8a8aa4", "#646480"
    p.oval(86, 101, 14, 11, g); p.poly([(74, 98), (98, 98), (100, 128), (92, 128), (90, 112), (84, 112), (82, 128), (75, 128)], g); p.shade([(90, 94), (100, 96), (100, 128), (92, 128)], gd, 8); p.oval(75, 88, 9, 9, g); p.oval(82, 88, 6, 9, gd); p.oval(82, 88, 4, 7, "#a88aa0"); p.line([(68, 90), (63, 98), (61, 90), (64, 82)], g, 4); p.poly([(70, 94), (64, 98), (71, 97)], "#ffffff"); p.dot(72, 86, INK); p.poly([(68, 80), (82, 79), (80, 84), (70, 84)], "#c8203e"); p.oval(74, 82, 1.4, 1.4, "#ffcf4a"); p.line([(75, 79), (72, 70)], "#ff8ac8", 3); p.line([(76, 79), (77, 68)], "#ffffff", 3); p.line([(77, 79), (82, 71)], "#ff8ac8", 3); p.poly([(84, 91), (98, 91), (99, 107), (84, 107)], "#3a2a8a"); p.rect(84, 105, 16, 2, "#ffcf4a"); sparkle(p, 92, 98, 3, "#ffcf4a")
    # bearded singer and little general on the left
    figure(p, 20, 128, .92, "#3a6ab8", "#3a6ab8", "#5a2a1e", dress=True, shade="#28488a", la=(-13, -40), ra=(10, -40)); p.poly([(15, 91), (25, 91), (24, 97), (20, 100), (16, 97)], "#5a2a1e"); p.line([(18, 93), (22, 93)], "#e03a4a"); p.poly([(12, 104), (28, 104), (30, 118), (32, 128), (8, 128), (10, 118)], "#3a6ab8"); p.poly([(23, 104), (28, 104), (32, 128), (25, 128)], "#28488a"); p.line([(9, 125), (31, 125)], "#ffcf4a"); p.oval(20, 81, 5, 3, "#5a2a1e")
    figure(p, 7, 134, .56, "#c8203e", "#ffffff", "#8a5a34", la=(-7, -20), ra=(9, -34)); p.oval(7, 107, 5, 2, "#2a2a5a"); p.line([(3, 114), (11, 114)], "#ffcf4a")
    # ringmaster from behind: red tailcoat, arms wide, hat raised, cane
    r, rd, rl = "#d81f34", "#94142a", "#ff6a5a"
    p.oval(50, 146, 20, 3, "#8a4a24"); p.rect(43, 120, 6, 22, "#f0e8dc"); p.rect(51, 120, 6, 22, "#d8ccc0"); p.rect(42, 132, 7, 13, INK); p.rect(51, 132, 7, 13, INK); p.rect(43, 133, 1, 9, "#5a5a72"); p.rect(52, 133, 1, 9, "#5a5a72"); p.rect(40, 144, 10, 3, INK); p.rect(50, 144, 10, 3, INK)
    p.line([(42, 91), (30, 88), (24, 74)], r, 6); p.line([(41, 89), (30, 86), (25, 75)], rl); p.line([(58, 91), (68, 94), (75, 84)], rd, 6)
    p.poly([(40, 87), (60, 87), (59, 108), (62, 134), (52, 124), (50, 112), (48, 124), (38, 134), (41, 108)], r); p.poly([(54, 87), (60, 87), (59, 108), (62, 134), (55, 127), (52, 110)], rd); p.line([(50, 88), (50, 110)], rd); p.line([(41, 107), (59, 107)], "#ffcf4a"); p.dot(47, 109, "#ffe98a"); p.dot(53, 109, "#ffe98a"); p.line([(40, 88), (46, 86)], "#ffcf4a", 2); p.line([(54, 86), (60, 88)], "#ffcf4a", 2); p.line([(38, 133), (47, 124)], "#ffcf4a"); p.line([(62, 133), (53, 124)], "#ffcf4a")
    p.rect(47, 82, 6, 5, SKIN); p.oval(50, 76, 6, 7, "#4a2a1a"); p.oval(44, 78, 1.4, 2, SKIN); p.oval(56, 78, 1.4, 2, SKIN); p.oval(23, 72, 2.6, 2.6, "#ffffff"); p.oval(76, 82, 2.6, 2.6, "#ffffff")
    p.poly([(13, 66), (28, 72), (27, 74), (12, 68)], INK); p.poly([(17, 66), (21, 54), (31, 58), (27, 70)], INK); p.line([(18, 65), (27, 69)], "#c8203e", 2); p.line([(22, 57), (19, 64)], "#5a5a72")
    p.line([(77, 80), (66, 66)], INK, 2); p.oval(66, 65, 2, 2, "#ffcf4a")
    for _ in range(45):
        p.dot(p.r.randrange(W), p.r.randrange(20, 125), p.r.choice(["#ffe14a", "#ff8ac8", "#8af0ff", "#ffffff"]))
    return p


PACK = [("the-wizard-of-oz", oz), ("singin-in-the-rain", rain), ("some-like-it-hot", some_like_it_hot), ("the-treasure-of-silver-lake", silver_lake), ("monty-python-and-the-holy-grail", holy_grail),
        ("life-of-brian", life_of_brian), ("little-lord-fauntleroy", little_lord), ("flashdance", flashdance), ("otto-der-film", otto), ("a-fish-called-wanda", wanda),
        ("the-naked-gun", naked_gun), ("the-big-lebowski", lebowski), ("bang-boom-bang", bang_boom_bang), ("bridget-jones", bridget), ("oceans-eleven", oceans),
        ("love-actually", love_actually), ("dreamship-surprise", surprise), ("rabbit-without-ears", rabbit_without_ears), ("the-greatest-showman", greatest_showman)]
