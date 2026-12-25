"""The 1990s up to 2002."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def groundhog():
    p = Poster(61)
    p.sky(["#8ab0dc", "#c8dcf0", "#fff0e0"], 0, 84)
    for x, w, h, c in ((0, 20, 34, "#c87a6a"), (20, 16, 26, "#e0b87a"), (64, 18, 30, "#7a9ab8"), (82, 18, 38, "#b86a5a")):
        p.rect(x, 84 - h, w, h, c); p.poly([(x - 1, 84 - h), (x + w, 84 - h), (x + w / 2, 76 - h)], "#ffffff")
        for y in range(90 - h, 80, 9):
            p.rect(x + 3, y, 3, 5, "#4a4a6a"); p.rect(x + w - 6, y, 3, 5, "#4a4a6a")
    p.sky(["#ffffff", "#d8e4f8", "#b0c4e8"], 82, H)
    # old clock radio showing six o'clock, again and again behind itself
    for k, (dx, dy, c) in enumerate([(14, -22, "#8a9ac0"), (9, -14, "#6a6a8a"), (4, -7, "#5a4a4a"), (0, 0, "#5a3424")]):
        x, y = 14 + dx, 32 + dy + 6
        p.rect(x, y, 58, 24, c); p.rect(x, y, 58, 2, "#e0b080" if k == 3 else "#c8d0e8"); p.rect(x + 4, y + 5, 38, 15, "#0c0a10")
    def digit(x, y, on):
        for i, r in enumerate([(1, 0, 5, 2), (0, 1, 2, 5), (5, 1, 2, 5), (1, 5, 5, 2), (0, 6, 2, 5), (5, 6, 2, 5), (1, 10, 5, 2)]):
            if str(i) in on:
                p.rect(x + r[0], y + r[1], r[2], r[3], "#ff5a2e")
    digit(20, 44, "013456"); p.rect(29, 47, 2, 2, "#ff5a2e"); p.rect(29, 51, 2, 2, "#ff5a2e"); digit(33, 44, "012456"); digit(43, 44, "012456")
    for y in range(44, 60, 3):
        p.rect(60, y, 10, 1, "#2a1810")
    # groundhog out of a stump, with a long shadow
    p.shade([(38, 140), (66, 140), (98, 118), (92, 108)], "#5a6a9a", 9)
    f, d, l = "#8a5a34", "#5a3820", "#c8986a"
    p.poly([(30, 124), (70, 124), (76, 148), (24, 148)], "#6a4a36"); p.oval(50, 124, 20, 5, "#d8b080"); p.oval(50, 124, 14, 3, "#8a6444")
    p.poly([(38, 124), (38, 100), (44, 90), (56, 90), (62, 100), (62, 124)], f); p.oval(50, 112, 8, 12, l); p.oval(50, 88, 12, 10, f); p.oval(50, 92, 7, 5, l)
    for x in (40, 60):
        p.oval(x, 80, 3, 3, d)
    for x in (45, 55):
        p.oval(x, 86, 2, 2, INK); p.dot(x - 1, 85, "#ffffff")
    p.oval(50, 90, 2, 1.4, INK); p.rect(48, 94, 5, 4, "#ffffff"); p.rect(50, 94, 1, 4, d); p.oval(42, 108, 3, 5, d); p.oval(58, 108, 3, 5, d)
    p.oval(50, 78, 13, 2, INK); p.rect(42, 66, 17, 12, INK); p.rect(42, 74, 17, 2, "#c82a3e")
    p.poly([(6, 144), (12, 134), (17, 143), (24, 136), (22, 147)], "#ffffff")
    return p


def cool_runnings():
    p = Poster(62)
    p.sky(["#4ac0f0", "#a8e4f8", "#ffffff"], 0, 74)
    p.poly([(0, 74), (0, 46), (16, 24), (30, 44), (46, 18), (64, 46), (80, 26), (100, 50), (100, 74)], "#8aa8d8"); p.poly([(16, 24), (30, 44), (22, 40), (16, 46), (8, 38)], "#ffffff"); p.poly([(46, 18), (60, 40), (50, 36), (44, 44), (34, 36)], "#ffffff"); p.poly([(80, 26), (94, 43), (82, 38), (72, 40)], "#ffffff")
    p.oval(78, 14, 7, 7, "#ffe14a"); palm(p, 12, 78, 52, "#8a5a34", "#1f9a4a", 8, "#5cc85a"); palm(p, 26, 76, 32, "#8a5a34", "#1f9a4a", -5, "#5cc85a")
    # ice track
    p.sky(["#ffffff", "#c8ecfa", "#7ac4ea"], 74, H); p.poly([(60, 74), (70, 74), (94, 110), (76, 150), (0, 150), (0, 128), (56, 106)], "#e8faff")
    for o in (0, 9, 18):
        p.line([(64 + o / 4, 74), (82 + o / 3, 106 + o / 3), (50 + o, 134 + o / 2), (0, 146 + o)], "#8ad0f0", 2)
    p.poly([(94, 72), (100, 72), (100, 150), (88, 150), (99, 110)], "#5aa8dc")
    # bobsleigh with four helmets
    p.poly([(4, 118), (16, 108), (76, 96), (92, 100), (94, 112), (80, 118), (14, 132), (6, 128)], "#1f9a4a"); p.poly([(5, 122), (92, 104), (94, 110), (80, 117), (14, 131)], "#ffd23f"); p.poly([(6, 126), (92, 109), (80, 118), (14, 132)], INK); p.poly([(4, 118), (16, 108), (24, 106), (12, 121)], "#8af0a0")
    p.line([(10, 136), (86, 120)], "#c4ccd8", 2); p.line([(18, 130), (18, 134)], "#c4ccd8", 2); p.line([(74, 118), (74, 122)], "#c4ccd8", 2)
    for i, (x, y, c) in enumerate([(30, 102, "#ffd23f"), (44, 99, "#1f9a4a"), (58, 96, "#e02a2e"), (72, 93, INK)]):
        p.oval(x, y - 2, 7, 8, c); p.poly([(x - 7, y - 3), (x - 1, y - 5), (x - 1, y + 1), (x - 6, y + 1)], "#9ae8ff"); p.rect(x - 5, y + 2, 5, 2, "#7a4a2c"); p.line([(x - 3, y - 9), (x + 4, y - 8)], "#ffffff")
    for _ in range(40):
        x = p.r.randrange(60, 100); p.dot(x, 112 + p.r.randrange(24), "#ffffff")
    for y in (92, 100, 116):
        p.line([(92, y), (100, y - 2)], "#ffffff")
    p.oval(18, 142, 5, 3, "#fff6dc")
    return p


def lion_king():
    p = Poster(63)
    p.sky(["#c82a2e", "#ff6a2e", "#ffb03a", "#ffe88a"], 0, 104); p.oval(62, 58, 32, 32, "#fff2b0"); p.glow(62, 58, 44, "#fff2b0", .4)
    for x, y in ((14, 22), (24, 16), (32, 26), (8, 34)):
        p.line([(x - 4, y - 2), (x, y + 1), (x + 4, y - 2)], "#5a1a28")
    # flat tree and grazing herd
    ink = "#2a0f1c"
    p.line([(14, 104), (16, 84), (10, 74)], ink, 2); p.line([(16, 84), (22, 74)], ink, 2); p.oval(14, 72, 14, 4, ink); p.oval(20, 67, 9, 3, ink)
    p.rect(0, 102, W, 10, "#8a2a2a")
    for x in (40, 52, 90):  # giraffes
        p.line([(x, 96), (x + 5, 80)], ink, 2); p.rect(x + 4, 78, 4, 2, ink); p.oval(x - 2, 97, 4, 2, ink); p.line([(x - 5, 97), (x - 5, 105)], ink); p.line([(x + 1, 97), (x + 1, 105)], ink)
    p.oval(72, 98, 6, 4, ink); p.oval(79, 97, 3, 3, ink); p.line([(81, 98), (83, 105)], ink); p.rect(67, 99, 2, 6, ink); p.rect(75, 99, 2, 6, ink)
    # log over the gorge: lion cub, meerkat, warthog in a row
    p.poly([(0, 118), (100, 108), (100, 118), (0, 129)], "#5a2a1c"); p.line([(0, 118), (100, 108)], "#e0803a", 2); p.poly([(10, 128), (22, 126), (18, 134)], "#5a2a1c")
    def lion(x, y, k, mane):
        if mane:
            p.oval(x - 9 * k, y - 15 * k, 7 * k, 8 * k, ink)
        p.oval(x, y - 9 * k, 9 * k, 4 * k, ink); p.oval(x - 10 * k, y - 15 * k, 4.4 * k, 4 * k, ink); p.oval(x - 7 * k, y - 19 * k, 1.6 * k, 1.6 * k, ink)
        for q, w in ((-7, -9), (-4, -3), (5, 3), (7, 9)):
            p.line([(x + q * k, y - 8 * k), (x + w * k, y)], ink, max(2, round(2 * k)))
        p.line([(x + 8 * k, y - 10 * k), (x + 15 * k, y - 14 * k), (x + 17 * k, y - 20 * k)], ink, max(1, round(k))); p.oval(x + 17 * k, y - 21 * k, 1.6 * k, 2 * k, ink)
    lion(74, 111, 1.15, True)
    p.oval(48, 104, 9, 6, ink); p.oval(37, 103, 5, 4, ink); p.line([(33, 104), (31, 100)], "#fff2dc"); p.rect(41, 106, 3, 9, ink); p.rect(52, 105, 3, 9, ink); p.line([(40, 98), (46, 95), (52, 98)], ink, 2); p.line([(57, 101), (60, 94)], ink)
    p.line([(23, 116), (23, 100)], ink, 4); p.oval(22, 97, 3, 3, ink); p.poly([(19, 97), (16, 98), (19, 99)], ink); p.line([(24, 103), (28, 108)], ink); p.line([(25, 114), (31, 112)], ink)
    # jungle below
    p.sky(["#5a1a2a", "#2a0f1c"], 130, H)
    for i in range(16):
        x = i * 7 - 3; c = ["#1f5a3a", "#2f7a44", "#143f2e"][i % 3]
        p.poly([(x, 150), (x - 6, 134 + i * 5 % 9), (x + 1, 140), (x + 7, 132 + i * 3 % 8), (x + 5, 150)], c)
    for x, y in ((12, 144), (54, 146), (86, 143)):
        p.oval(x, y, 4, 2, ["#ff5fb0", "#ffe14a", "#3fe0e8"][x % 3])
    return p


def toy_story():
    p = Poster(64)
    p.sky(["#5ab4ec", "#7ac8f4"], 0, 100)
    for x, y, r in ((12, 12, 8), (42, 20, 9), (74, 10, 8), (92, 32, 8), (20, 40, 9), (58, 46, 8), (86, 62, 9), (6, 70, 8)):
        cloud(p, x, y, r)
    p.sky(["#c88a5a", "#9a5e3a"], 100, H)
    for y in (108, 118, 130, 143):
        p.line([(0, y), (W, y)], "#7a4628")
    p.rect(0, 97, W, 4, "#ffffff")
    # toy box
    p.poly([(16, 74), (84, 74), (80, 126), (20, 126)], "#e8b85a"); p.shade([(16, 74), (84, 74), (84, 80), (16, 80)], "#5a3418", 12); p.rect(20, 90, 60, 3, "#c8863a"); p.rect(20, 108, 60, 3, "#c8863a"); p.poly([(66, 74), (84, 74), (80, 126), (66, 126)], "#c89040")
    # hat on a rag doll's head, space helmet beside it, both turned away
    p.oval(36, 58, 9, 10, "#8a4a24"); p.oval(36, 51, 19, 4, "#7a4420"); p.poly([(26, 51), (28, 38), (35, 42), (43, 37), (46, 51)], "#a8622e"); p.rect(27, 47, 19, 3, "#5a2e14"); p.poly([(24, 74), (28, 66), (45, 66), (48, 74)], "#ffd84a"); p.line([(34, 66), (34, 74)], "#e03a3a"); p.line([(40, 66), (40, 74)], "#e03a3a"); p.line([(25, 70), (47, 70)], "#e03a3a"); p.poly([(29, 64), (43, 64), (36, 71)], "#d8303e")
    p.oval(66, 55, 14, 15, "#c8f0fa"); p.oval(66, 57, 9, 11, "#7a3a9a"); p.d.arc((52, 40, 80, 70), 190, 290, fill="#ffffff", width=2); p.poly([(50, 74), (54, 66), (78, 66), (82, 74)], "#ffffff"); p.rect(54, 66, 24, 3, "#5ac83a"); p.poly([(44, 72), (52, 60), (54, 72)], "#ffffff"); p.line([(44, 72), (52, 60)], "#e03a8a", 2); p.poly([(88, 72), (80, 60), (78, 72)], "#ffffff"); p.line([(88, 72), (80, 60)], "#e03a8a", 2)
    # toys on the floor: dinosaur, pig bank, blocks, ball, soldiers left out
    p.oval(14, 130, 8, 6, "#ff9ab0"); p.oval(7, 128, 4, 4, "#ffb8c8"); p.oval(4, 129, 1.6, 1.6, "#d8607a"); p.rect(10, 134, 3, 4, "#d8607a"); p.rect(17, 134, 3, 4, "#d8607a"); p.rect(13, 123, 4, 1, INK); p.dot(7, 126, INK)
    p.poly([(84, 142), (82, 124), (76, 118), (78, 110), (88, 110), (92, 120), (98, 134), (100, 144), (94, 142)], "#4ab84a"); p.rect(75, 113, 5, 3, "#4ab84a"); p.oval(83, 113, 1, 1, "#ffffff"); p.poly([(86, 124), (91, 128), (92, 140), (87, 140)], "#c8f08a"); p.rect(84, 142, 5, 3, "#2f7a34"); p.rect(93, 142, 5, 3, "#2f7a34")
    p.oval(64, 137, 9, 9, "#ffe14a"); p.d.chord((55, 132, 73, 142), 0, 180, fill="#3a7ae0"); p.rect(55, 135, 19, 3, "#3a7ae0"); sparkle(p, 64, 136, 3, "#ff3b4f")
    for x, y, c in ((28, 134, "#e03a3a"), (39, 134, "#3a7ae0"), (33, 123, "#3fae54")):
        p.rect(x, y, 11, 11, "#ffe8b8"); p.d.rectangle((x, y, x + 10, y + 10), outline=c); p.rect(x + 4, y + 3, 3, 5, c)
    return p


def babe():
    p = Poster(65)
    p.sky(["#8ad0f4", "#d8f0f4", "#fff2c8"], 0, 78); cloud(p, 20, 18, 12); cloud(p, 80, 30, 11)
    p.oval(18, 92, 46, 26, "#8ac85a"); p.oval(86, 94, 46, 30, "#6ab04a"); p.sky(["#7ac04e", "#4a963e"], 86, H)
    # farm
    p.rect(64, 50, 20, 16, "#c8402e"); p.poly([(62, 50), (66, 42), (82, 42), (86, 50)], "#8a2a24"); p.rect(71, 56, 6, 10, "#fff2dc"); p.line([(71, 56), (76, 65)], "#c8402e"); p.line([(76, 56), (71, 65)], "#c8402e"); p.rect(86, 40, 6, 26, "#c4ccd8"); p.oval(89, 40, 3, 3, "#8a92a4")
    p.line([(14, 66), (14, 40)], "#8a92a4"); 
    for a in range(0, 360, 60):
        p.line([(14, 40), (14 + 7 * cos(a * pi / 180), 40 + 7 * sin(a * pi / 180))], "#c4ccd8", 2)
    # sheep in rank and file
    for r, (y, k, n) in enumerate([(84, .7, 6), (96, .9, 5), (110, 1.15, 4)]):
        for i in range(n):
            x = (i + .5 + (r % 2) * .15) * 100 / n
            for q in (-4, 3):
                p.rect(round(x + q * k), round(y + 3 * k), 2, round(5 * k), "#3a2f34")
            p.oval(x, y, 7 * k, 5 * k, "#d8d0dc"); p.oval(x, y - 1, 7 * k, 5 * k, "#fffaf0"); p.oval(x, y - 3 * k, 3 * k, 3.6 * k, "#3a2f34"); p.oval(x, y - 6 * k, 3 * k, 1.6 * k, "#fffaf0"); p.dot(round(x - 1), round(y - 3 * k), "#ffffff"); p.dot(round(x + 1), round(y - 3 * k), "#ffffff")
    # little pig in charge
    s, d = "#ffb0b8", "#e07a8a"
    p.oval(50, 146, 30, 5, "#3a7a34"); p.oval(52, 131, 17, 11, s); p.shade([(40, 134), (70, 134), (62, 144), (44, 144)], d, 8)
    for x in (40, 48, 58, 64):
        p.rect(x, 138, 4, 9, s); p.rect(x, 145, 4, 2, "#8a4a54")
    p.oval(36, 124, 10, 10, s); p.poly([(28, 119), (27, 109), (35, 115)], d); p.poly([(38, 114), (45, 109), (45, 119)], d); p.oval(32, 128, 5, 4, d); p.dot(30, 128, "#8a4a54"); p.dot(34, 128, "#8a4a54"); p.oval(31, 121, 1, 1.4, INK); p.oval(39, 121, 1, 1.4, INK); p.line([(69, 127), (73, 124), (72, 121), (75, 120)], d, 2)
    # three singing mice on a post
    p.rect(82, 122, 9, 28, "#8a5a3a"); p.rect(81, 120, 11, 3, "#b87e50")
    for x in (82, 87, 91):
        p.oval(x, 117, 2, 3, "#a89a94"); p.oval(x - 1, 112, 1.4, 1.4, "#ffb0b8"); p.oval(x + 1, 112, 1.4, 1.4, "#ffb0b8"); p.oval(x, 114, 1.6, 1.6, "#a89a94"); p.dot(x, 115, "#ff3b4f")
    return p


def apollo():
    p = Poster(66)
    p.rect(0, 0, W, H, "#04060f"); p.stars(90, 140)
    p.oval(24, 126, 62, 48, "#5a5e6c"); p.oval(20, 124, 58, 44, "#8a8e9c")
    for x, y, r in ((10, 100, 9), (40, 96, 6), (30, 118, 11), (60, 116, 7), (4, 128, 8), (52, 136, 9), (22, 142, 7)):
        p.oval(x, y, r, r * .7, "#6a6e7c"); p.oval(x + 1, y + 1, r * .8, r * .5, "#a8acb8")
    # earth, far away
    p.oval(80, 24, 13, 13, "#2a7ae0"); p.poly([(72, 18), (80, 13), (85, 20), (79, 26), (75, 24)], "#3fae54"); p.poly([(82, 28), (90, 24), (91, 31), (85, 34)], "#3fae54"); p.line([(69, 22), (78, 29), (92, 20)], "#ffffff"); p.shade([(80, 11), (68, 20), (70, 34), (80, 37), (76, 24)], "#04060f", 9); p.glow(80, 24, 19, "#5ab8ff", .3)
    p.line([(78, 36), (84, 60), (72, 82), (50, 78)], "#ffe14a") ; p.line([(50, 78), (40, 66)], "#04060f")
    # joined ships drifting, gas leaking from the side
    p.poly([(34, 52), (50, 40), (64, 60), (48, 72)], "#c4ccd8"); p.poly([(50, 40), (57, 50), (41, 62), (34, 52)], "#f4f6fa"); p.poly([(34, 52), (50, 40), (40, 30), (30, 38)], "#e0b04a"); p.poly([(48, 72), (64, 60), (70, 72), (60, 78)], "#4a4e5c")
    p.poly([(30, 38), (40, 30), (34, 22), (22, 22), (18, 32)], "#8a7a4a"); p.poly([(24, 24), (32, 24), (28, 31)], "#ffe98a"); p.line([(18, 32), (10, 36)], "#c4ccd8"); p.line([(22, 22), (18, 14)], "#c4ccd8"); p.line([(34, 22), (38, 14)], "#c4ccd8")
    p.poly([(52, 52), (58, 47), (62, 53), (56, 58)], "#241c2a")
    for i in range(34):
        a = p.r.gauss(-.35, .3); r = p.r.randrange(4, 40)
        p.oval(60 + r * cos(a), 50 + r * sin(a), 1 + r // 18, 1 + r // 18, p.r.choice(["#ffffff", "#c8e8ff", "#8ab8e0"]))
    # square filter in a round hole, held with tape
    p.rect(56, 116, 36, 27, "#c4ccd8"); p.d.rectangle((56, 116, 91, 142), outline="#6a7080"); p.oval(74, 129, 11, 11, "#2a2e3a"); p.rect(66, 121, 17, 17, "#e8f0d8")
    for y in range(123, 137, 3):
        p.rect(68, y, 13, 1, "#8a9a74")
    p.poly([(60, 118), (65, 116), (72, 126), (67, 128)], "#8a92a4"); p.poly([(80, 133), (85, 131), (90, 140), (85, 142)], "#8a92a4")
    return p


def mission():
    p = Poster(67)
    p.sky(["#eaf4fc", "#c8dcec"], 0, H)
    p.poly([(0, 0), (22, 24), (22, 104), (0, 150)], "#a8c4dc"); p.poly([(100, 0), (78, 24), (78, 104), (100, 150)], "#94b4d0"); p.poly([(0, 0), (100, 0), (78, 24), (22, 24)], "#dceaf6"); p.poly([(22, 104), (78, 104), (100, 150), (0, 150)], "#f8fcff")
    for i in range(1, 6):
        x = 22 + i * 56 / 6; p.line([(x, 104), (i * 100 / 6, 150)], "#a8c4dc"); p.line([(x, 24), (x, 104)], "#b8d0e4")
    for y in (44, 64, 84):
        p.line([(22, y), (78, y)], "#b8d0e4"); q = (y - 24) / 80
        p.line([(22, y), (0, q * 150)], "#7a9ab8"); p.line([(78, y), (100, q * 150)], "#7a9ab8")
    for y, a, b in ((110, 16, 84), (120, 11, 90), (133, 5, 96)):
        p.line([(a, y), (b, y)], "#a8c4dc")
    # laser beams
    for a, b in (((0, 96), (78, 40)), ((22, 86), (100, 118)), ((0, 126), (78, 92)), ((22, 30), (100, 70)), ((6, 140), (100, 104))):
        p.line([a, b], "#ff9aa0", 3); p.line([a, b], "#ff2a3e")
    # hatch, rope, hanging agent
    p.rect(40, 6, 20, 9, "#1c2430"); p.d.rectangle((38, 4, 61, 16), outline="#6a86a0")
    p.line([(50, 10), (50, 60)], "#2a3444", 1)
    p.poly([(34, 58), (62, 58), (64, 66), (36, 66)], "#17141f"); p.oval(29, 62, 5, 5, "#17141f"); p.oval(27, 64, 3, 3, "#e8b890"); p.line([(38, 64), (28, 76), (18, 78)], "#17141f", 4); p.line([(58, 60), (68, 52), (80, 54)], "#17141f", 5); p.line([(60, 65), (72, 68), (84, 64)], "#17141f", 5); p.line([(42, 58), (30, 50), (18, 52)], "#17141f", 4); p.oval(16, 78, 2, 2, "#e8b890"); p.oval(16, 52, 2, 2, "#e8b890"); p.line([(50, 56), (45, 60)], "#8a92a4")
    # one drop falls
    p.oval(28, 86, 1.6, 2, "#3a8ae0"); p.line([(28, 81), (28, 84)], "#3a8ae0")
    # terminal and a fuse burning along the bottom
    p.rect(40, 108, 20, 12, "#4a5a70"); p.rect(42, 110, 16, 8, "#0c2a1c"); p.line([(43, 112), (50, 112)], "#5cf07a"); p.line([(43, 115), (54, 115)], "#5cf07a"); p.poly([(36, 120), (64, 120), (68, 127), (32, 127)], "#6a7c94"); p.line([(38, 122), (62, 122)], "#c8dcec"); p.line([(36, 125), (64, 125)], "#c8dcec")
    p.line([(100, 143), (74, 146), (56, 141), (40, 145)], "#3a2a2a", 2); p.glow(38, 145, 11, "#ff8a2e", .9); p.oval(38, 145, 3, 3, "#ffe14a"); sparkle(p, 38, 145, 6, "#fff6c0")
    return p


def men_in_black():
    p = Poster(68)
    p.sky(["#0a0a24", "#1c1c50", "#3a3a84"], 0, 100); p.stars(40, 60)
    # two observation towers with discs, one takes off
    for x, h in ((22, 62), (78, 48)):
        p.line([(x - 5, 100), (x - 2, 100 - h)], "#8a92b0", 2); p.line([(x + 5, 100), (x + 2, 100 - h)], "#8a92b0", 2)
        for y in range(100 - h, 98, 8):
            p.line([(x - 4, y + 4), (x + 4, y)], "#5a6284")
    p.oval(22, 36, 13, 4, "#c4ccd8"); p.oval(22, 33, 7, 4, "#e8ecf4")
    p.shade([(66, 26), (90, 20), (94, 60), (66, 56)], "#5cf0a0", 5); p.oval(78, 20, 17, 5, "#c4ccd8"); p.oval(78, 16, 9, 5, "#7af0c0")
    for x in (66, 72, 78, 84, 90):
        p.dot(x, 21, "#ff3b4f")
    p.rect(0, 100, W, 50, "#12122c")
    # two black suits, heads out of the picture: only ties and shades
    for x, w in ((30, 21), (72, 23)):
        p.poly([(x - w, 150), (x - w + 2, 94), (x - 8, 84), (x + 8, 84), (x + w - 2, 94), (x + w, 150)], "#08080f"); p.line([(x - w, 150), (x - w + 2, 94), (x - 8, 84)], "#5a5a8a"); p.line([(x + 8, 84), (x + w - 2, 94), (x + w, 150)], "#5a5a8a"); p.poly([(x - 7, 84), (x + 7, 84), (x, 112)], "#ffffff"); p.poly([(x - 2, 86), (x + 2, 86), (x + 3, 104), (x, 109), (x - 3, 104)], INK); p.line([(x - 7, 84), (x - 9, 98), (x, 116), (x + 9, 98), (x + 7, 84)], "#2a2a4a")
    for x, s in ((30, "#e8b890"), (72, "#8a5436")):
        p.oval(x, 70, 9, 11, s); p.rect(x - 4, 79, 8, 6, s); p.poly([(x - 9, 68), (x - 9, 60), (x - 4, 57), (x + 6, 57), (x + 9, 62), (x + 9, 68), (x + 6, 63), (x - 6, 63)], "#17131f"); glasses(p, x, 69, 4, INK, "#9ad8ff"); p.rect(x - 2, 76, 5, 1, "#6a3a34")
    # memory eraser flash
    p.line([(50, 142), (50, 112)], "#c4ccd8", 5); p.line([(49, 142), (49, 112)], "#ffffff"); p.rect(47, 124, 7, 2, "#4a5068"); p.oval(50, 139, 3, 6, "#e8b890"); p.glow(50, 107, 24, "#ff5a5a", .7); p.glow(50, 107, 14, "#ffffff", 1); sparkle(p, 50, 107, 12)
    # cat with a galaxy on its collar
    p.oval(88, 142, 9, 9, "#e08a3a"); p.oval(86, 131, 6, 5, "#e08a3a"); p.poly([(81, 129), (81, 122), (86, 127)], "#e08a3a"); p.poly([(87, 127), (91, 122), (92, 129)], "#e08a3a"); p.dot(84, 130, "#5cf07a"); p.dot(88, 130, "#5cf07a"); p.oval(85, 139, 3, 3, "#2a1a6a"); p.dot(85, 139, "#ffffff"); p.dot(84, 138, "#ff7fd0"); p.dot(87, 140, "#3fe0e8")
    return p


def run_lola():
    p = Poster(69)
    p.sky(["#ffe14a", "#ffc02e", "#ff8a2e"], 0, 104)
    # spiral of time and three clocks
    for i in range(150):
        a = i * .16; r = 4 + i * .42
        p.oval(50 + r * cos(a), 50 + r * sin(a), 2, 2, "#ff9a1e")
    for x, y, r, m in ((18, 22, 13, 0), (82, 20, 11, 1), (86, 62, 9, 2)):
        p.oval(x, y, r, r, INK); p.oval(x, y, r - 2, r - 2, "#ffffff"); p.line([(x, y), (x, y - r + 4)], INK, 2); p.line([(x, y), (x + [-5, 0, 4][m], y + [-3, 0, 3][m] - (m == 1) * 4)], "#e0202e", 1); p.line([(x, y), (x - r * .5, y - 1)], INK, 2)
    # Berlin front with tower
    p.rect(0, 84, W, 22, "#a8503a")
    for x, h in ((0, 20), (13, 28), (28, 16), (60, 22), (74, 30), (88, 18)):
        p.rect(x, 86 - h, 13, h + 4, "#c8603a")
        for y in range(90 - h, 84, 7):
            p.rect(x + 3, y, 2, 4, "#6a2a2e"); p.rect(x + 8, y, 2, 4, "#6a2a2e")
    p.line([(48, 86), (48, 34)], "#8a3a34", 2); p.oval(48, 50, 4, 4, "#8a3a34"); p.line([(48, 34), (48, 24)], "#e0202e")
    p.sky(["#4a3a4a", "#2a2030"], 104, H)
    for x in range(-6, 100, 22):
        p.poly([(x, 128), (x + 12, 128), (x + 8, 132), (x - 4, 132)], "#e8e0d0")
    # running woman with flaming red hair
    s = "#f0c09a"
    p.line([(48, 100), (62, 108), (74, 102)], "#4a8a6a", 7); p.line([(46, 100), (36, 116), (20, 118)], "#3a7a5a", 7); p.poly([(72, 98), (79, 101), (76, 109), (71, 106)], INK); p.poly([(21, 114), (15, 112), (14, 122), (21, 122)], INK)
    p.poly([(42, 72), (58, 70), (54, 100), (42, 100)], "#a8c8d8"); p.line([(56, 74), (68, 84), (78, 76)], s, 5); p.line([(43, 75), (32, 86), (22, 78)], s, 5); p.rect(41, 98, 14, 3, INK)
    p.oval(55, 60, 7, 8, s); p.poly([(60, 53), (54, 48), (42, 46), (28, 42), (32, 50), (18, 50), (28, 57), (16, 62), (30, 64), (24, 72), (38, 68), (48, 68), (50, 58)], "#ff2a1e"); p.line([(52, 51), (36, 48)], "#ff8a4a"); p.line([(46, 60), (30, 60)], "#c8101e", 2); p.dot(58, 59, INK); p.rect(58, 64, 3, 1, "#a8303a")
    for y in (80, 92, 106):
        p.line([(0, y), (14, y)], "#ffffff")
    # red phone and a bag of money
    p.rect(66, 134, 24, 12, "#e0202e"); p.oval(78, 139, 5, 4, "#ffffff"); p.oval(78, 139, 2, 2, "#e0202e"); p.line([(64, 132), (68, 129), (88, 129), (92, 132)], "#ff5a4a", 4)
    p.poly([(8, 148), (10, 136), (28, 136), (30, 148)], "#ffffff"); p.line([(13, 136), (16, 130), (22, 130), (25, 136)], "#c4ccd8", 2)
    for x, y in ((11, 133), (18, 133), (24, 134)):
        p.rect(x, y, 6, 3, "#5aa86a")
    return p


def truman():
    p = Poster(70)
    # painted sky wall with panels
    p.sky(["#4aa8e8", "#8accf4", "#d8f0fa"], 0, 106)
    for x, y, r in ((20, 20, 14), (72, 32, 16), (30, 56, 12), (92, 64, 11)):
        cloud(p, x, y, r, "#ffffff", "#c8e4f4")
    for x in (24, 50, 76):
        p.line([(x, 0), (x, 106)], "#7ab8e0")
    for y in (28, 68):
        p.line([(0, y), (W, y)], "#7ab8e0")
    # stairs along the wall to a black door
    p.rect(68, 22, 13, 24, INK); p.d.rectangle((67, 21, 81, 46), outline="#c8e4f4")
    for i in range(12):
        x, y = 66 - i * 4, 46 + i * 5
        p.rect(x, y, 22 if i == 0 else 5, 3, "#e8f4fc"); p.rect(x, y + 3, 5, 106 - y - 3, "#a8d0ea"); p.rect(x + 4, y + 3, 1, 106 - y - 3, "#8abede")
    person(p, 46, 71, 24, "#2a2a4a", la=(-.35, -.75), ra=(.3, -.55), head="#8a5a34"); p.poly([(43, 52), (50, 52), (49, 62), (44, 62)], "#f4f0e8")
    # sailing boat whose bow pierced the sky
    p.sky(["#3a9ac8", "#1f6a9a", "#154a7a"], 104, H); ripples(p, 108, 148, "#a8e4f4", 26)
    p.poly([(2, 104), (32, 102), (38, 98), (30, 116), (8, 118)], "#ffffff"); p.line([(4, 109), (33, 107)], "#d8303e", 2); p.line([(16, 104), (16, 44)], "#8a5a34", 2); p.poly([(14, 48), (14, 98), (0, 96)], "#fff6e4"); p.poly([(18, 54), (18, 98), (31, 96)], "#f0e0c8"); p.poly([(37, 92), (46, 96), (42, 101), (47, 106), (36, 104)], INK)
    # viewers: the scene is on air; a lens looks on, a fallen spotlight floats
    p.poly([(60, 132), (78, 122), (86, 134), (68, 144)], "#3a3a4a"); p.oval(84, 126, 6, 9, "#5a5a6a"); p.oval(85, 126, 4, 7, "#fff2a0"); p.line([(62, 130), (58, 122), (70, 118)], "#5a5a6a", 2); p.line([(56, 143), (96, 143)], "#a8e4f4", 2)
    p.oval(12, 134, 11, 11, "#17131f"); p.oval(12, 134, 8, 8, "#2a3a5a"); p.oval(12, 134, 4, 4, "#0a0a14"); p.dot(9, 130, "#ffffff"); p.dot(10, 130, "#ffffff"); p.oval(24, 125, 2, 2, "#ff2a3e")
    return p


def notting_hill():
    p = Poster(71)
    p.sky(["#8ac4ec", "#dcf0f8"], 0, 30)
    for x, c, d in ((0, "#ff9ab0", "#d8708a"), (33, "#fff0b0", "#d8c070"), (67, "#a8dcc0", "#78b494")):
        p.rect(x, 12, 33, 106, c); p.rect(x, 10, 33, 3, "#ffffff"); p.rect(x + 32, 12, 1, 106, d)
        for q in (6, 20):
            p.rect(x + q - 1, 21, 10, 19, "#ffffff"); p.rect(x + q, 22, 8, 17, "#5a7a9a"); p.rect(x + q, 30, 8, 1, "#ffffff"); p.rect(x + q + 4, 22, 1, 17, "#ffffff"); p.rect(x + q - 1, 41, 10, 2, d)
    # blue door in the middle
    p.rect(36, 56, 27, 64, "#ffffff"); p.rect(39, 60, 21, 60, "#1f5ac8"); p.poly([(34, 56), (65, 56), (50, 47)], "#ffffff"); p.rect(39, 60, 21, 8, "#9ad8ff"); p.rect(49, 60, 1, 8, "#1f5ac8")
    for x in (41, 51):
        for y, h in ((71, 18), (93, 20)):
            p.d.rectangle((x, y, x + 7, y + h), outline="#123a8a")
    p.oval(49, 91, 1, 1, "#ffd23f"); p.rect(46, 87, 8, 2, "#ffd23f")
    # bookshop with globe, poster of a film star as a silhouette
    p.rect(2, 56, 30, 62, "#2a4a7a"); p.rect(4, 58, 26, 7, "#ffd86a"); p.rect(4, 68, 18, 36, "#d8f0f8"); p.rect(24, 68, 6, 50, "#1c3050")
    for y in (78, 90, 102):
        p.rect(4, y, 18, 2, "#8a5a34")
        for i in range(8):
            p.rect(5 + i * 2, y - 6 - i % 3, 2, 6 + i % 3, ["#e03a4a", "#3fae54", "#ffd23f", "#7a4ac0", "#3a8ae0"][(i + y) % 5])
    p.oval(13, 73, 3, 3, "#3a8ae0"); p.dot(12, 72, "#3fae54"); p.dot(14, 74, "#3fae54")
    p.rect(70, 60, 26, 40, "#ffffff"); p.rect(72, 62, 22, 36, "#ff5fa0"); p.oval(83, 76, 6, 7, "#7a1a4a"); p.poly([(76, 72), (80, 67), (88, 67), (92, 76), (91, 90), (75, 90)], "#7a1a4a"); p.poly([(72, 98), (76, 87), (90, 87), (94, 98)], "#7a1a4a"); sparkle(p, 76, 66, 2); sparkle(p, 90, 69, 1)
    p.sky(["#b8b0bc", "#8a8296"], 118, H); p.rect(0, 118, W, 2, "#e0d8e4")
    for y in (127, 138):
        p.line([(0, y), (W, y)], "#7a7288")
    # couple with a spilled orange juice, fruit stall
    person(p, 41, 142, 42, "#3a5a8a", la=(-.2, -.42), ra=(.24, -.55), head="#6a4428"); p.oval(41, 105, 3, 4, "#f0c8a0"); p.poly([(37, 108), (46, 108), (45, 122), (38, 122)], "#ffffff"); p.oval(42, 114, 3, 5, "#ffa12e")
    person(p, 60, 142, 40, INK, la=(-.26, -.55), ra=(.2, -.42), head="#a8502a"); p.oval(59, 107, 3, 4, "#f4d0b0"); p.oval(60, 102, 5, 2, "#17131f"); glasses(p, 58, 106, 1.4)
    p.poly([(49, 118), (53, 118), (52, 124), (50, 124)], "#ffa12e")
    p.poly([(74, 128), (98, 128), (100, 138), (72, 138)], "#8a5a34")
    for i in range(12):
        p.oval(76 + i % 6 * 4, 127 - i // 6 * 3, 2, 2, "#ffa12e" if i < 6 else "#ff3b4f")
    p.rect(74, 138, 2, 10, "#5a3820"); p.rect(96, 138, 2, 10, "#5a3820")
    return p


def manitu():
    p = Poster(72)
    p.sky(["#2a9ad8", "#8ad8f0", "#ffe8b8"], 0, 86); p.oval(82, 18, 9, 9, "#fff2b0")
    # rock shaped like a shoe
    p.poly([(26, 88), (28, 34), (34, 30), (50, 32), (54, 54), (70, 62), (86, 68), (90, 78), (88, 88)], "#d8602e"); p.poly([(26, 88), (27, 78), (90, 80), (88, 88)], "#8a3420"); p.poly([(28, 34), (34, 30), (50, 32), (50, 38), (28, 40)], "#ff9a5a")
    for i in range(4):
        p.line([(50 + i * 4, 46 + i * 4), (56 + i * 4, 44 + i * 5)], "#ffd8a0", 2)
    p.shade([(28, 40), (38, 40), (40, 78), (27, 78)], "#a8442a", 8)
    p.poly([(0, 88), (0, 62), (10, 60), (14, 88)], "#c8502a"); p.poly([(94, 88), (95, 70), (100, 70), (100, 88)], "#c8502a")
    p.sky(["#f0b45a", "#d8883a", "#a85a2a"], 86, H)
    for x, y, k in ((8, 112, 1.2), (92, 106, .9)):
        p.rect(round(x - 2), round(y - 22 * k), 5, round(24 * k), "#3a8a4a"); p.line([(x, y - 8 * k), (x - 8 * k, y - 8 * k), (x - 8 * k, y - 16 * k)], "#3a8a4a", 3); p.line([(x, y - 5 * k), (x + 7 * k, y - 5 * k), (x + 7 * k, y - 14 * k)], "#3a8a4a", 3)
    # two blood brothers riding on ONE folding chair joke: a horse and a pink ranch flag
    def horse(x, y, c, d, k=1.0):
        p.oval(x, y - 16 * k, 12 * k, 6 * k, c); p.poly([(x - 9 * k, y - 18 * k), (x - 15 * k, y - 30 * k), (x - 23 * k, y - 27 * k), (x - 22 * k, y - 23 * k), (x - 16 * k, y - 23 * k), (x - 11 * k, y - 11 * k)], c); p.line([(x - 14 * k, y - 31 * k), (x - 8 * k, y - 19 * k)], d, 2); p.line([(x + 11 * k, y - 18 * k), (x + 16 * k, y - 8 * k)], d, 3)
        for q in (-9, -6, 6, 9):
            p.line([(x + q * k, y - 14 * k), (x + q * k, y)], c, 2)
    horse(36, 128, "#4a2a24", INK); horse(74, 124, "#f4ece0", "#c8b8a8")
    person(p, 37, 118, 30, "#e8c88a", la=(-.3, -.5), ra=(.1, -.45), ll=(-.12, -.05), rl=(.14, -.05), head="#c8885a"); p.poly([(32, 90), (36, 85), (42, 88), (43, 104), (39, 100), (33, 100)], INK); p.rect(33, 89, 9, 1, "#ff3b4f"); p.oval(36, 93, 3, 3, "#c8885a"); p.line([(41, 88), (45, 80)], "#ffffff", 2)
    person(p, 75, 114, 30, "#8a6a44", la=(-.3, -.5), ra=(.1, -.45), ll=(-.12, -.05), rl=(.14, -.05), head="#e8b890"); p.oval(75, 84, 8, 2, "#d8b070"); p.rect(71, 79, 8, 5, "#d8b070")
    # treasure map in four pieces and a folding chair
    p.poly([(6, 136), (26, 132), (28, 146), (8, 149)], "#ffe8b0"); p.line([(17, 134), (18, 147)], "#c89a5a"); p.line([(7, 142), (27, 139)], "#c89a5a"); p.line([(20, 142), (25, 137)], "#e02a2e"); p.line([(20, 137), (25, 142)], "#e02a2e")
    p.line([(72, 146), (88, 132)], "#8a92a4", 2); p.line([(86, 146), (74, 132), (72, 120)], "#8a92a4", 2); p.line([(72, 134), (90, 132)], "#e05a8a", 3); p.line([(71, 120), (74, 130)], "#e05a8a", 3)
    return p


def chicken_run():
    p = Poster(73)
    p.sky(["#141a4a", "#2a3a7a", "#6a7ab8"], 0, 92); p.stars(30, 50); moon(p, 74, 28, 17)
    # patched flying machine full of hens before the moon
    p.poly([(26, 42), (72, 34), (84, 40), (74, 50), (34, 54)], "#a8683a"); p.line([(30, 47), (80, 40)], "#6a3a20"); p.poly([(8, 26), (62, 20), (60, 26), (10, 32)], "#e0b070"); p.poly([(40, 50), (90, 44), (88, 50), (44, 57)], "#c8904e")
    for x in range(14, 60, 9):
        p.line([(x, 31 - (x - 14) // 9), (x + 8, 44)], "#6a3a20")
    p.oval(24, 47, 2, 11, "#d8dce8"); p.poly([(80, 40), (92, 26), (96, 28), (88, 42)], "#e0b070"); p.rect(50, 45, 6, 4, "#e03a3a"); p.rect(62, 42, 5, 4, "#3a8ae0")
    def hen(x, y, k, c="#c8703a"):
        p.oval(x, y - 5 * k, 5 * k, 5 * k, c); p.line([(x, y - 8 * k), (x, y - 14 * k)], c, max(2, round(3 * k))); p.oval(x, y - 14 * k, 2.6 * k, 2.6 * k, c); p.oval(x, y - 17 * k, 2 * k, 1.2 * k, "#ff3b3e"); p.poly([(x - 2 * k, y - 14 * k), (x - 5 * k, y - 13 * k), (x - 2 * k, y - 12 * k)], "#ffc42e"); p.dot(round(x - 1), round(y - 15 * k), "#ffffff")
        for q in (-1.5, 1.5):
            p.line([(x + q * k, y - k), (x + q * k, y + 3 * k)], "#ffc42e")
    for x, y, c in ((38, 42, "#e0a05a"), (47, 41, "#c8703a"), (56, 39, "#f0e0d0"), (65, 38, "#c8703a")):
        hen(x, y, .7, c)
    # camp: huts, searchlight, fence
    p.sky(["#3a3a5a", "#1f1f38"], 92, H)
    for x in (4, 36, 68):
        p.poly([(x, 100), (x + 4, 88), (x + 24, 88), (x + 28, 100)], "#5a4a5a"); p.rect(x + 2, 100, 24, 10, "#7a5a4a"); p.rect(x + 11, 101, 6, 9, "#2a1f2a")
    p.shade([(96, 74), (20, 128), (60, 136)], "#fff6b0", 6); p.rect(92, 70, 8, 40, "#4a4058"); p.rect(90, 68, 10, 6, "#6a5e78")
    for x in range(2, 104, 16):
        p.rect(x, 108, 3, 42, "#8a6a4a"); p.line([(x + 1, 108), (x + 5, 103)], "#8a6a4a", 2)
    for y in (106, 112, 120, 128, 136, 144):
        p.line([(0, y), (W, y)], "#a8a8c0")
        for x in range((y * 3) % 8, 100, 10):
            p.dot(x, y - 1, "#e8e8f8"); p.dot(x + 1, y + 1, "#e8e8f8")
    hen(42, 134, 1.7); p.poly([(37, 114), (47, 114), (45, 120), (39, 120)], "#3fae7a"); p.line([(48, 126), (56, 118), (58, 110)], "#c8703a", 3); p.line([(58, 114), (58, 104)], "#c4ccd8", 1); p.oval(58, 102, 2, 3, "#c4ccd8")
    p.oval(74, 143, 4, 5, "#fff6e8"); p.oval(83, 144, 4, 5, "#fff6e8"); p.oval(14, 144, 4, 5, "#fff6e8")
    return p


def cast_away():
    p = Poster(74)
    p.sky(["#ff8a5a", "#ffc07a", "#ffe8b0"], 0, 70); p.oval(24, 52, 13, 13, "#fff6d8"); cloud(p, 66, 20, 14, "#ffe0d0", "#f0a890")
    p.sky(["#4ac8d0", "#1f94b8", "#156a9a"], 68, 112); ripples(p, 70, 110, "#d8f8f0", 26); p.shade([(16, 68), (32, 68), (38, 112), (8, 112)], "#fff2c0", 5)
    # raft with a sail of two plastic walls and far off a ship
    p.poly([(76, 66), (96, 66), (94, 70), (78, 70)], "#6a5a7a"); p.rect(82, 62, 8, 4, "#6a5a7a")
    p.poly([(38, 88), (66, 86), (70, 92), (36, 94)], "#8a5a34"); p.line([(38, 91), (68, 89)], "#c89a5a"); p.line([(54, 87), (54, 64)], "#6a4428", 2); p.poly([(54, 64), (66, 68), (64, 84), (54, 86)], "#e8f4fa"); p.poly([(54, 64), (46, 70), (46, 85), (54, 86)], "#a8c8d8"); person(p, 43, 90, 15, "#4a2a20", la=(-.3, -.4), w=2)
    p.poly([(0, 116), (36, 108), (70, 112), (100, 106), (100, 150), (0, 150)], "#ffe4a8"); p.line([(0, 116), (36, 108), (70, 112), (100, 106)], "#ffffff", 3); p.shade([(0, 126), (100, 120), (100, 150), (0, 150)], "#e8bc78", 6)
    palm(p, 94, 126, 92, "#8a5a34", "#2f8a44", -14, "#5cb850"); 
    for x, y in ((78, 38), (82, 40)):
        p.oval(x, y, 3, 3, "#6a4428")
    # ball with a face painted by a hand, straw hair
    p.oval(36, 131, 17, 5, "#c89a5a"); p.oval(36, 116, 16, 16, "#fff8f0"); p.shade([(36, 104), (52, 116), (44, 130), (34, 132)], "#d8ccc8", 5); p.line([(21, 112), (32, 106), (36, 100)], "#c8bcb8"); p.line([(51, 112), (42, 106), (36, 100)], "#c8bcb8"); p.line([(24, 127), (36, 122), (48, 127)], "#c8bcb8")
    p.poly([(26, 116), (27, 108), (33, 106), (40, 106), (46, 110), (47, 118), (41, 126), (31, 125)], "#c83a2a")
    for x in (28, 33, 38, 43):
        p.line([(x, 109), (x - 1 + (x - 34) // 6, 102)], "#c83a2a", 2)
    p.rect(31, 113, 3, 3, "#fff8f0"); p.rect(39, 113, 3, 3, "#fff8f0"); p.rect(32, 120, 9, 2, "#fff8f0")
    for i, x in enumerate(range(26, 48, 3)):
        p.line([(36 + (x - 36) * .4, 101), (x, 88 + abs(i - 3) * 2)], ["#c89a4a", "#8a6a3a"][i % 2])
    # ice skate, coconut, parcel with wings
    p.rect(62, 126, 22, 16, "#c89a68"); p.rect(62, 132, 22, 2, "#e8d0a8"); p.rect(72, 126, 2, 16, "#e8d0a8"); p.poly([(77, 129), (82, 127), (81, 131)], "#e07a3a"); p.oval(10, 140, 6, 5, "#6a4428"); p.oval(9, 138, 3, 2, "#a87850"); p.poly([(48, 138), (54, 138), (55, 143), (60, 145), (60, 147), (47, 147)], "#ffffff"); p.line([(46, 149), (62, 149)], "#8a92a4")
    return p


def billy_elliot():
    p = Poster(75)
    p.rect(0, 0, W, 104, "#a8503a")
    for y in range(0, 104, 6):
        for x in range(-6 + (y // 6 % 2) * 6, 104, 12):
            p.d.rectangle((x, y, x + 11, y + 5), outline="#7a3428")
            if (x * 7 + y * 3) % 5 == 0:
                p.rect(x + 1, y + 1, 10, 4, "#b8604a")
    p.glow(50, 48, 44, "#ffd88a", .55)
    p.sky(["#5a5a72", "#34344a"], 104, H); p.rect(0, 102, W, 3, "#8a8a9a")
    # leaping boy, with a swan's shadow on the wall
    sw = "#6a2a24"
    p.oval(58, 40, 20, 9, sw); p.line([(72, 38), (82, 30), (80, 18), (74, 16)], sw, 4); p.poly([(74, 13), (66, 17), (74, 19)], sw); p.poly([(44, 36), (24, 14), (40, 18), (48, 8), (60, 34)], sw)
    ink, s = "#22283e", "#f0c09a"
    p.line([(48, 66), (30, 72), (12, 68)], ink, 5); p.line([(52, 66), (70, 72), (88, 66)], ink, 5); p.poly([(12, 65), (4, 66), (12, 71)], "#ffffff"); p.poly([(88, 63), (97, 62), (89, 69)], "#ffffff")
    p.poly([(43, 44), (57, 44), (55, 68), (45, 68)], "#ffffff"); p.rect(44, 62, 12, 5, ink); p.line([(45, 46), (32, 38), (20, 28)], s, 3); p.line([(55, 46), (68, 38), (80, 28)], s, 3); p.oval(50, 34, 6, 7, s); p.poly([(44, 33), (45, 26), (55, 26), (56, 33), (50, 29)], "#7a4a2a"); p.dot(48, 34, INK); p.dot(52, 34, INK); p.rect(48, 38, 4, 1, "#c8584a")
    p.oval(50, 114, 22, 3, "#22223a")
    # nail with boxing gloves, ballet shoes on the ground
    p.line([(84, 70), (80, 84)], "#e8e0d0"); p.line([(84, 70), (90, 84)], "#e8e0d0"); p.dot(84, 69, "#c4ccd8")
    for x in (79, 91):
        p.oval(x, 90, 5, 6, "#c8202e"); p.oval(x - 1, 88, 2, 2, "#ff7a7a"); p.rect(x - 3, 83, 7, 3, "#ffffff")
    for x, y, d in ((20, 134, 1), (46, 138, 1)):
        p.poly([(x - 8, y - 6), (x + 4, y - 4), (x + 18, y + 2), (x + 19, y + 6), (x + 8, y + 7), (x - 8, y + 4)], "#ffb0b8"); p.poly([(x - 6, y - 5), (x + 3, y - 3), (x + 8, y + 1), (x - 5, y)], "#8a4a5a"); p.line([(x - 6, y - 5), (x - 10, y - 14), (x - 2, y - 18), (x + 2, y - 10)], "#ffd0d4"); p.rect(x + 15, y + 1, 4, 5, "#e88a98")
    p.rect(70, 128, 22, 14, "#2a2a3a"); p.oval(76, 136, 4, 4, "#8a92a4"); p.oval(86, 136, 4, 4, "#8a92a4"); p.oval(76, 136, 1, 1, INK); p.oval(86, 136, 1, 1, INK); p.rect(74, 130, 14, 2, "#ffd23f")
    return p


def shrek():
    p = Poster(76)
    p.sky(["#3a5a4a", "#7a9a4a", "#d8d86a"], 0, 84); p.oval(24, 24, 9, 9, "#fff6b0")
    for x, h in ((6, 84), (90, 80), (74, 62)):
        p.poly([(x - 5, 100), (x - 2, 100 - h), (x + 2, 100 - h), (x + 6, 100)], "#2a3a28"); p.line([(x, 60), (x + 12, 48), (x + 10, 40)], "#2a3a28", 2); p.line([(x, 46), (x - 12, 34)], "#2a3a28", 2)
        for q in (-9, 9):
            p.line([(x + q, 44), (x + q, 58)], "#5a7a3a", 2)
    # house in a tree stump
    p.poly([(26, 100), (30, 66), (38, 58), (66, 58), (72, 68), (76, 100)], "#7a5a34"); p.poly([(20, 68), (36, 46), (48, 40), (62, 46), (82, 66), (66, 62), (40, 62)], "#5a7a34"); p.poly([(36, 46), (48, 40), (62, 46), (50, 50)], "#8ab04a"); p.rect(58, 32, 7, 16, "#6a5a4a"); p.oval(66, 26, 4, 3, "#c8d8b0"); p.oval(72, 19, 5, 4, "#c8d8b0")
    p.poly([(44, 100), (44, 80), (50, 74), (57, 80), (57, 100)], "#4a2e1c"); p.line([(50, 75), (50, 100)], "#2e1a10"); p.oval(54, 89, 1, 1, "#ffd23f"); p.oval(35, 80, 4, 4, "#ffd86a"); p.line([(31, 80), (39, 80)], "#4a2e1c"); p.oval(66, 80, 4, 4, "#ffd86a"); p.line([(62, 80), (70, 80)], "#4a2e1c")
    # outhouse with a moon in the door
    p.rect(80, 74, 14, 28, "#8a6438"); p.poly([(78, 75), (96, 71), (96, 75), (78, 79)], "#5a3e22"); p.line([(84, 80), (84, 101)], "#5a3e22"); p.line([(90, 80), (90, 101)], "#5a3e22"); p.oval(87, 85, 3, 3, "#ffe98a"); p.oval(88, 84, 2, 2, "#8a6438")
    p.sky(["#5a7a34", "#3a5a2e", "#22402a"], 98, H); p.oval(50, 120, 46, 9, "#4a6a4a"); p.oval(50, 120, 40, 6, "#6a8a5a")
    for x, y in ((30, 120), (62, 117), (74, 122)):
        p.oval(x, y, 3, 2, "#a8c87a")
    # out of the pool: green trumpet ears and grey long ears, only from behind
    p.oval(34, 118, 15, 15, "#8ac83a"); p.poly([(19, 122), (49, 122), (49, 134), (19, 134)], "#4a6a4a"); p.line([(22, 110), (12, 102)], "#8ac83a", 5); p.line([(46, 110), (56, 102)], "#8ac83a", 5); p.oval(11, 101, 4, 4, "#6aa82a"); p.oval(57, 101, 4, 4, "#6aa82a"); p.oval(11, 101, 2, 2, "#c8f07a"); p.oval(57, 101, 2, 2, "#c8f07a"); p.line([(28, 108), (34, 106), (40, 108)], "#6aa82a")
    p.oval(72, 118, 9, 10, "#8a8a94"); p.poly([(63, 121), (81, 121), (81, 130), (63, 130)], "#4a6a4a"); p.poly([(66, 112), (62, 94), (70, 108)], "#8a8a94"); p.poly([(76, 109), (84, 93), (79, 112)], "#8a8a94"); p.line([(72, 107), (72, 120)], "#3a3a44", 4)
    p.line([(16, 122), (52, 122)], "#a8c87a"); p.line([(62, 121), (82, 121)], "#a8c87a")
    # warning sign, onion with layers
    p.rect(12, 136, 2, 14, "#8a6438"); p.poly([(2, 128), (26, 126), (27, 138), (3, 140)], "#c89a5a"); p.oval(14, 132, 4, 4, "#fff2dc"); p.dot(12, 132, INK); p.dot(15, 132, INK); p.rect(12, 135, 4, 2, "#fff2dc"); p.oval(80, 139, 10, 8, "#e8d8a0"); p.poly([(74, 134), (80, 124), (86, 134)], "#c8b06a"); p.line([(80, 126), (78, 121)], "#8ab04a", 2); p.d.arc((74, 131, 86, 147), 90, 270, fill="#a8884a"); p.d.arc((77, 131, 83, 147), 90, 270, fill="#a8884a")
    return p


def monsters():
    p = Poster(77)
    p.sky(["#141c3a", "#22345a", "#3a5a7a"], 0, H)
    # endless hall of doors on rails
    cols = ["#e05a5a", "#ffd86a", "#7ac8a0", "#b78ae0", "#ff9ac0", "#5aa8e0", "#f0f0e0", "#e08a3a"]
    for row, (y, k) in enumerate([(4, .55), (30, .75), (62, 1.05)]):
        p.rect(0, y, W, max(1, round(2 * k)), "#8a9ab0")
        step = 20 * k; x = -6 + row * 5; i = row * 3
        while x < 100:
            w, h = round(13 * k), round(22 * k); c = cols[i % 8]
            p.rect(round(x + w / 2), y, 1, round(4 * k), "#8a9ab0"); p.rect(round(x), y + round(4 * k), w, h, "#ffffff"); p.rect(round(x) + 1, y + round(4 * k) + 1, w - 2, h - 1, c); p.oval(x + w - 3, y + 4 * k + h * .55, .8, .8, "#5a3a1a"); p.dot(round(x + w / 2), round(y + 4 * k) - 1, "#ff3b3e")
            if i % 3 == 0 and k > .7:
                p.oval(x + w / 2, y + 4 * k + h * .3, 2 * k, 2 * k, "#ffffff")
            x += step; i += 1
    # the one with flowers in a frame, light behind it
    p.rect(0, 116, W, 34, "#5a6a7a"); p.rect(0, 116, W, 2, "#a8b8c8")
    for x in range(0, 100, 10):
        p.poly([(x, 142), (x + 5, 142), (x + 1, 150), (x - 4, 150)], "#ffd23f")
    p.rect(33, 62, 34, 62, "#4a5668"); p.rect(36, 66, 28, 58, "#fff2a0"); p.rect(47, 58, 6, 4, "#ff3b3e"); p.glow(50, 58, 9, "#ff5a5a", .6); p.poly([(36, 66), (50, 70), (50, 128), (36, 124)], "#ffffff")
    for x, y in ((40, 78), (45, 90), (40, 102), (45, 114)):
        p.oval(x, y, 2.6, 2.6, "#ff7ac0"); p.dot(x, y, "#ffe14a")
    p.shade([(50, 124), (64, 124), (84, 150), (46, 150)], "#fff2a0", 9)
    # big furry hand and one-eyed ball looking round the corner, small pigtails in the light
    for y in range(74, 122, 8):
        p.poly([(100, y - 6), (82 + (y % 3), y), (100, y + 8)], "#8a5ad8")
    p.rect(88, 72, 12, 50, "#8a5ad8")
    for x, y in ((92, 80), (95, 96), (90, 108)):
        p.oval(x, y, 3, 3, "#3fdc9a")
    p.oval(68, 98, 4, 3, "#8a5ad8"); p.oval(68, 104, 4, 3, "#8a5ad8"); p.oval(68, 110, 4, 3, "#8a5ad8"); p.rect(68, 95, 22, 18, "#8a5ad8")
    p.oval(16, 120, 13, 13, "#ffb03a"); p.oval(19, 117, 7, 7, "#ffffff"); p.oval(21, 117, 4, 4, "#7a3a9a"); p.oval(21, 117, 2, 2, INK); p.line([(12, 129), (22, 129)], INK); p.poly([(8, 109), (7, 104), (12, 107)], "#fff2dc"); p.poly([(20, 107), (24, 103), (24, 109)], "#fff2dc"); p.rect(10, 132, 3, 10, "#ffb03a"); p.rect(19, 132, 3, 10, "#ffb03a")
    p.poly([(53, 122), (56, 108), (62, 108), (65, 122)], "#ff8ac8"); p.oval(59, 104, 4, 4, "#ffd0a8"); p.oval(59, 101, 4, 2, INK); p.oval(54, 100, 2, 2, INK); p.oval(64, 100, 2, 2, INK); p.rect(56, 122, 2, 4, "#ffd0a8"); p.rect(61, 122, 2, 4, "#ffd0a8")
    return p


def amelie():
    p = Poster(78)
    p.sky(["#2a5a3a", "#6a9a3a", "#d8c84a"], 0, 70)
    p.oval(26, 26, 9, 9, "#fff2a0")
    # white church on the hill, houses
    p.poly([(0, 70), (20, 58), (50, 50), (80, 56), (100, 66), (100, 80), (0, 80)], "#1f4a2e")
    for x, w, h in ((40, 7, 20), (60, 7, 20), (48, 11, 28)):
        p.rect(x, 54 - h * .6, w, h, "#fff6d8"); p.oval(x + w / 2, 54 - h * .6, w * .5, h * .4, "#fff6d8")
    p.rect(51, 48, 5, 9, "#8a8a4a")
    # cafe with red awning and warm light
    p.rect(0, 74, W, 44, "#a8281e"); p.rect(4, 86, 92, 28, "#ffd86a"); p.shade([(4, 86), (96, 86), (96, 114), (4, 114)], "#ffb03a", 5)
    for x in range(0, 100, 10):
        p.poly([(x, 74), (x + 5, 74), (x + 4, 88), (x - 1, 88)], "#fff2dc"); p.oval(x + 1, 88, 2, 2, "#fff2dc"); p.oval(x + 6, 88, 2, 2, "#d8402e")
    for x in (4, 34, 65, 94):
        p.rect(x, 86, 2, 30, "#6a1a14")
    # woman with bobbed hair from behind the bar, raspberries on fingers
    p.oval(20, 100, 7, 8, INK); p.oval(20, 102, 4, 5, "#ffe0c0"); p.rect(14, 96, 13, 3, INK); p.dot(18, 102, INK); p.dot(22, 102, INK); p.line([(18, 105), (22, 105)], "#d8202e"); p.poly([(11, 116), (14, 109), (26, 109), (29, 116)], "#d8202e")
    p.rect(40, 104, 20, 2, "#8a4a1e"); p.rect(44, 96, 4, 8, "#3a8a4a"); p.rect(52, 98, 4, 6, "#ffffff"); p.poly([(72, 108), (76, 97), (84, 97), (88, 108)], "#3a7a4a"); p.line([(80, 86), (80, 97)], "#3a2a1a")
    p.sky(["#4a3a2a", "#2a2018"], 116, H)
    # garden gnome with a suitcase, polaroids of its trip
    
    p.poly([(42, 146), (42, 128), (48, 122), (56, 122), (62, 128), (62, 146)], "#2a6ac0"); p.oval(52, 118, 8, 8, "#f4c09a"); p.poly([(44, 119), (60, 119), (57, 134), (52, 139), (47, 134)], "#ffffff"); p.poly([(42, 115), (52, 90), (62, 115)], "#e0202e"); p.oval(52, 118, 2, 2, "#e88a6a"); p.dot(48, 116, INK); p.dot(56, 116, INK); p.rect(42, 137, 21, 3, INK); p.rect(50, 137, 4, 3, "#ffd23f"); p.rect(42, 146, 9, 4, "#5a3420"); p.rect(54, 146, 9, 4, "#5a3420"); p.rect(65, 138, 12, 10, "#8a5a2e"); p.rect(68, 136, 6, 2, "#5a3420")
    for x, y, c in ((4, 124, 0), (22, 130, 1), (80, 122, 2)):
        p.rect(x, y, 15, 17, "#ffffff"); p.rect(x + 2, y + 2, 11, 10, ["#8ad0f4", "#ffb86a", "#2a3a7a"][c]); p.poly([(x + 6, y + 12), (x + 7, y + 7), (x + 8, y + 12)], "#e0202e")
        if c == 0: p.poly([(x + 9, y + 12), (x + 11, y + 5), (x + 13, y + 12)], "#e0c07a")
        if c == 1: p.rect(x + 9, y + 5, 3, 7, "#8a5a7a")
        if c == 2: p.rect(x + 9, y + 3, 1, 9, "#ffd23f"); p.rect(x + 11, y + 5, 2, 7, "#ffd23f")
    for i in range(5):  # raspberries
        p.oval(68 + i * 7, 146 - (i % 2) * 3, 2.6, 2.6, "#e0204a"); p.dot(67 + i * 7, 145 - (i % 2) * 3, "#ff8aa0")
    return p


def ice_age():
    p = Poster(79)
    p.sky(["#2a6ac0", "#6ab4ec", "#d8f0fa"], 0, 74); p.oval(80, 16, 8, 8, "#ffffff")
    p.poly([(0, 78), (0, 30), (12, 18), (20, 34), (30, 26), (40, 50), (54, 40), (70, 56), (86, 34), (100, 48), (100, 78)], "#a8d4f0"); p.poly([(12, 18), (20, 34), (14, 44), (4, 34)], "#ffffff"); p.poly([(86, 34), (96, 45), (86, 50), (78, 46)], "#ffffff")
    p.sky(["#ffffff", "#c8e4f8"], 76, 100)
    # herd on its way: mammoth, sloth, sabre-tooth
    m = "#6a4434"
    p.oval(34, 60, 17, 14, m); p.oval(18, 52, 11, 11, m); p.oval(17, 43, 7, 5, "#8a5e48"); p.line([(12, 56), (7, 68), (8, 78), (12, 80)], m, 5); p.line([(16, 62), (12, 74), (4, 72)], "#fff6e0", 2); p.line([(21, 62), (20, 76), (12, 78)], "#fff6e0", 2)
    for x in (22, 31, 40, 46):
        p.rect(x, 66, 5, 20, m if x % 2 else "#543226")
    for x in range(20, 52, 4):
        p.line([(x, 70), (x - 1, 76)], "#8a5e48")
    p.dot(15, 51, "#ffffff"); p.line([(50, 56), (54, 68)], m, 2)
    p.oval(64, 72, 5, 8, "#c8b04a"); p.oval(63, 60, 5, 5, "#c8b04a"); p.oval(60, 58, 1.6, 1.6, "#ffffff"); p.oval(65, 57, 1.6, 1.6, "#ffffff"); p.dot(60, 58, INK); p.dot(65, 57, INK); p.line([(60, 70), (54, 78)], "#c8b04a", 2); p.line([(68, 70), (74, 76)], "#c8b04a", 2); p.rect(61, 79, 3, 7, "#a88a34"); p.rect(66, 79, 3, 7, "#a88a34")
    p.oval(88, 76, 10, 5, "#d8945a"); p.oval(80, 70, 5, 5, "#d8945a"); p.line([(78, 74), (78, 80)], "#ffffff"); p.line([(82, 74), (82, 80)], "#ffffff"); p.poly([(76, 66), (77, 62), (80, 66)], "#d8945a"); p.poly([(82, 65), (84, 62), (85, 67)], "#d8945a"); p.dot(78, 69, "#5cf07a"); p.dot(82, 69, "#5cf07a")
    for x in (80, 84, 92, 96):
        p.rect(x, 78, 2, 9, "#b8743e")
    # block of ice with an acorn, a crack runs up, squirrel above
    p.sky(["#8accf0", "#4a9adc", "#1f62b0", "#123c80"], 98, H)
    p.line([(0, 98), (W, 98)], "#ffffff", 2)
    p.shade([(8, 100), (24, 100), (10, 150), (0, 150)], "#d8f4ff", 5); p.shade([(76, 100), (90, 100), (100, 128), (88, 150)], "#d8f4ff", 4)
    p.line([(50, 122), (46, 114), (53, 108), (49, 100)], "#ffffff", 2); p.line([(46, 114), (34, 108), (28, 101)], "#ffffff"); p.line([(53, 108), (66, 105), (74, 99)], "#ffffff"); p.line([(50, 142), (56, 150)], "#ffffff")
    p.oval(50, 134, 8, 9, "#a86a2e"); p.oval(47, 132, 3, 5, "#e0a45a"); p.poly([(46, 142), (54, 142), (50, 147)], "#a86a2e"); p.d.chord((40, 120, 60, 136), 180, 360, fill="#6a4020"); p.line([(50, 120), (51, 115)], "#6a4020", 2); p.rect(41, 126, 19, 2, "#8a5a30")
    p.poly([(44, 98), (45, 88), (52, 86), (56, 92), (55, 98)], "#9a7a5a"); p.poly([(54, 96), (62, 92), (64, 82), (58, 78), (60, 88), (54, 90)], "#7a5a3e"); p.oval(45, 86, 5, 4, "#9a7a5a"); p.oval(42, 83, 2, 2, "#ffffff"); p.oval(47, 82, 2, 2, "#ffffff"); p.dot(42, 84, INK); p.dot(47, 83, INK); p.line([(40, 88), (34, 90)], "#9a7a5a", 2); p.line([(38, 91), (38, 94)], "#ffffff", 2); p.line([(44, 96), (38, 99)], "#9a7a5a", 2)
    return p


def catch_me():
    p = Poster(80)
    p.sky(["#ff8a3a", "#ffb84a", "#ffe08a"], 0, H)
    for r in range(90, 10, -16):
        p.oval(50, 58, r, r, ["#ff9a3e", "#ffc05a"][(r // 16) % 2])
    # airliner climbs, trail loops through the picture
    trail = [(0, 128), (24, 118), (40, 98), (32, 82), (18, 88), (24, 106), (54, 100), (70, 70), (74, 48)]
    p.line(trail, "#ffffff", 3)
    p.poly([(68, 52), (74, 20), (79, 10), (83, 21), (80, 54)], "#e8f4fa"); p.poly([(72, 34), (46, 48), (46, 53), (72, 44)], "#4a9ac8"); p.poly([(81, 34), (100, 42), (100, 47), (81, 44)], "#3a7aa8"); p.poly([(69, 48), (60, 56), (69, 55)], "#4a9ac8"); p.poly([(80, 49), (90, 56), (80, 55)], "#3a7aa8"); p.rect(76, 14, 5, 2, "#2a3a5a")
    for y in range(22, 48, 4):
        p.dot(76, y, "#2a3a5a"); p.dot(79, y, "#2a3a5a")
    # pilot's cap
    p.poly([(8, 32), (14, 18), (36, 14), (54, 26), (50, 34), (30, 30)], "#1c2a5a"); p.poly([(12, 32), (30, 29), (50, 34), (49, 41), (30, 38), (14, 40)], INK); p.poly([(14, 40), (30, 38), (48, 41), (42, 47), (22, 46)], "#2a2a34"); p.line([(18, 43), (40, 44)], "#8a8aa0"); p.poly([(26, 30), (36, 30), (31, 36)], "#ffd23f"); p.line([(20, 29), (42, 29)], "#ffd23f")
    # chase: slim figure with case ahead, man in hat behind
    ink = "#241a3a"
    p.poly([(0, 126), (100, 116), (100, 150), (0, 150)], "#c8482e"); p.line([(0, 126), (100, 116)], "#ffffff", 2)
    person(p, 74, 124, 44, "#1c2a5a", la=(-.28, -.5), ra=(.3, -.68), ll=(-.3, -.16), rl=(.24, 0), lean=3); p.rect(54, 101, 13, 9, "#8a4a24"); p.rect(58, 99, 5, 2, "#5a2e14"); p.rect(73, 82, 10, 3, INK); p.poly([(72, 82), (75, 78), (83, 79), (83, 82)], "#1c2a5a"); p.poly([(75, 89), (80, 89), (78, 97)], "#ffffff")
    person(p, 24, 131, 44, ink, la=(-.3, -.62), ra=(.42, -.62), ll=(-.32, -.14), rl=(.26, 0), lean=4); p.oval(28, 90, 9, 1.6, "#5a4a6a"); p.rect(23, 85, 10, 5, "#5a4a6a"); glasses(p, 29, 93, 1.6, "#ffffff", "#ffffff"); p.poly([(19, 96), (31, 96), (32, 116), (16, 118)], "#6a5a4a")
    # cheques flutter
    for x, y, t in ((44, 116, 3), (90, 72, -3), (10, 70, 4), (58, 138, -4), (84, 138, 3), (22, 143, -2), (52, 70, 3)):
        p.poly([(x - 7, y + t), (x + 6, y - t), (x + 8, y - t + 7), (x - 5, y + t + 7)], "#d8f0d0"); p.line([(x - 4, y + t + 2), (x + 3, y - t + 3)], "#4a8a5a"); p.line([(x - 3, y + t + 4), (x, y + 3)], "#4a8a5a")
    return p


PACK = [("groundhog-day", groundhog), ("cool-runnings", cool_runnings), ("the-lion-king", lion_king), ("toy-story", toy_story), ("babe", babe), ("apollo-13", apollo),
        ("mission-impossible", mission), ("men-in-black", men_in_black), ("run-lola-run", run_lola), ("the-truman-show", truman), ("notting-hill", notting_hill), ("the-shoe-of-manitu", manitu),
        ("chicken-run", chicken_run), ("cast-away", cast_away), ("billy-elliot", billy_elliot), ("shrek", shrek), ("monsters-inc", monsters), ("amelie", amelie), ("ice-age", ice_age), ("catch-me-if-you-can", catch_me)]
