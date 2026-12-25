"""2013 until today."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def frozen():
    p = Poster(101)
    p.sky(["#0c1a4a", "#1f4a9a", "#4aa0d8", "#b8e8fa"], 0, 100); p.stars(40, 60)
    for i, c in enumerate(["#3fdcb0", "#5cf0c8", "#b77bff"]):  # northern lights
        for x in range(0, W):
            y = 16 + i * 7 + 6 * sin(x / 12 + i); p.shade([(x, y), (x + 1, y), (x + 1, y + 9), (x, y + 9)], c, 5)
    p.poly([(0, 100), (0, 66), (18, 44), (34, 72), (50, 60), (68, 74), (84, 48), (100, 70), (100, 100)], "#5a8ac8"); p.poly([(18, 44), (26, 58), (18, 56), (10, 58)], "#ffffff"); p.poly([(84, 48), (92, 59), (84, 58), (76, 61)], "#ffffff")
    # palace of ice
    for x, y, w in ((36, 52, 8), (57, 48, 8), (44, 34, 13), (30, 66, 6), (65, 64, 6)):
        p.rect(x, y, w, 98 - y, "#8adcf8"); p.rect(x, y, 2, 98 - y, "#ffffff"); p.rect(x + w - 2, y, 2, 98 - y, "#3a9ad8"); p.poly([(x - 1, y), (x + w, y), (x + w / 2, y - w * 1.9)], "#c8f4ff"); p.poly([(x + w / 2, y), (x + w, y), (x + w / 2, y - w * 1.9)], "#5ab8ec")
    p.poly([(46, 98), (46, 84), (50, 78), (55, 84), (55, 98)], "#1f6ab8"); sparkle(p, 50, 60, 5)
    # stairs of ice over the gorge
    p.sky(["#f4fcff", "#c0e0f8", "#8ab8e8"], 98, H)
    for i in range(8):
        p.poly([(46 - i * 4, 98 + i * 3), (56 - i * 4, 98 + i * 3), (54 - i * 4, 101 + i * 3), (44 - i * 4, 101 + i * 3)], "#3a9ad8"); p.line([(46 - i * 4, 98 + i * 3), (56 - i * 4, 98 + i * 3)], "#ffffff")
    # woman with a blond braid seen from behind, cape and snow magic
    p.poly([(24, 142), (30, 116), (38, 112), (46, 116), (58, 144)], "#5ac0f0"); p.poly([(30, 116), (18, 142), (12, 146), (62, 148), (56, 136), (46, 116)], "#a8e4fc"); p.shade([(38, 112), (46, 116), (60, 146), (40, 146)], "#ffffff", 6); p.line([(44, 118), (56, 110), (66, 102)], "#a8e4fc", 3); p.oval(67, 101, 2, 2, "#ffe0c8"); p.oval(38, 105, 6, 7, "#fff0b0"); p.line([(38, 108), (33, 118), (34, 128)], "#fff0b0", 4); p.line([(36, 112), (33, 114)], "#d8b860"); p.line([(35, 119), (32, 121)], "#d8b860")
    for i in range(26):
        a = i * .5; r = 2 + i * .55
        p.dot(round(74 + r * cos(a)), round(96 + r * sin(a)), "#ffffff")
    # snowman taken apart: carrot, coal, twig; reindeer antlers
    p.oval(82, 138, 8, 7, "#ffffff"); p.oval(80, 127, 6, 6, "#ffffff"); p.oval(92, 143, 4, 4, "#ffffff"); p.poly([(76, 128), (66, 126), (76, 131)], "#ff8a2e"); p.dot(78, 125, INK); p.dot(82, 125, INK); p.dot(82, 137, INK); p.dot(82, 141, INK); p.line([(90, 134), (97, 126), (99, 122)], "#5a3a28"); p.line([(96, 127), (99, 128)], "#5a3a28"); p.line([(80, 121), (79, 116)], "#5a3a28"); p.line([(81, 121), (84, 117)], "#5a3a28")
    for _ in range(40):
        p.dot(p.r.randrange(W), p.r.randrange(H), "#ffffff")
    return p


def school_comedy():  # Fack ju Göhte
    p = Poster(102)
    p.sky(["#5ab8f0", "#b8e4f8"], 0, 40)
    # school, cut open: gym above, tunnel with money below
    p.rect(4, 22, 92, 62, "#e8c87a"); p.rect(4, 20, 92, 4, "#a8502e"); p.rect(4, 48, 92, 2, "#c89a4a")
    for x in range(9, 94, 15):
        p.rect(x, 29, 10, 13, "#ffffff"); p.rect(x + 1, 30, 8, 11, "#4a8ab8"); p.line([(x + 1, 40), (x + 8, 31)], "#9ad8f4")
    p.oval(50, 12, 7, 7, "#ffffff"); p.oval(50, 12, 6, 6, "#fff2dc"); p.line([(50, 12), (50, 8)], INK); p.line([(50, 12), (53, 13)], INK)
    # graffiti tag shapes and a train wagon sprayed
    p.rect(8, 54, 34, 26, "#1f5a44"); p.d.rectangle((8, 54, 41, 79), outline="#8a5a34"); p.line([(12, 60), (24, 60)], "#e8f4ec"); p.line([(12, 65), (34, 65)], "#e8f4ec"); p.line([(12, 70), (28, 70)], "#ff7a7a"); p.line([(12, 73), (28, 70)], "#ff7a7a"); p.oval(35, 72, 3, 3, None, "#e8f4ec")
    for x, y, c in ((50, 62, "#ff5fb0"), (60, 58, "#3fe0e8"), (70, 64, "#ffe14a"), (82, 58, "#3fdc7a"), (88, 66, "#ff5a2e")):
        p.oval(x, y, 6, 5, c); p.oval(x, y, 3, 2, "#e8c87a"); p.line([(x, y + 5), (x, y + 11)], c)
    # teacher in hooded jacket, feet on the desk, paintball
    s = "#e8b088"
    p.rect(50, 96, 40, 4, "#a8683a"); p.rect(54, 100, 3, 16, "#7a4626"); p.rect(84, 100, 3, 16, "#7a4626"); p.rect(0, 84, W, 32, "#d8a86a"); p.rect(0, 84, W, 2, "#b88448")
    p.rect(44, 98, 46, 4, "#8a5230"); p.rect(48, 102, 3, 15, "#6a3c20"); p.rect(84, 102, 3, 15, "#6a3c20")
    p.line([(18, 104), (18, 117)], "#5a5a6a", 2); p.line([(32, 104), (32, 117)], "#5a5a6a", 2); p.line([(14, 84), (16, 104), (34, 104)], "#5a5a6a", 3); p.poly([(18, 82), (32, 80), (36, 104), (20, 104)], "#3a3a4a"); p.line([(32, 102), (48, 98), (62, 94)], "#4a6a9a", 7); p.poly([(61, 87), (67, 88), (66, 98), (60, 98)], "#ffffff"); p.line([(60, 97), (67, 97)], "#e0302e"); p.oval(26, 73, 6, 7, s); p.poly([(19, 73), (20, 65), (28, 63), (33, 68), (32, 71), (25, 69)], "#3a2418"); glasses(p, 28, 73, 2, INK, "#9ad8ff"); p.line([(24, 86), (14, 80), (20, 72)], "#3a3a4a", 4); p.line([(26, 80), (28, 88)], "#ffcf4a")
    p.oval(78, 94, 4, 4, "#ff3b4f"); p.line([(78, 90), (79, 87)], "#5a3420"); p.rect(68, 95, 7, 3, "#3a7ae0"); p.rect(69, 92, 7, 3, "#3fae54")
    # below: tunnel with a shovel and bags of loot
    p.rect(0, 116, W, 34, "#5a3a28"); p.rect(0, 116, W, 3, "#8a8a92")
    for _ in range(40):
        p.dot(p.r.randrange(W), 120 + p.r.randrange(30), "#7a5238")
    p.poly([(6, 150), (10, 128), (24, 122), (78, 122), (94, 130), (98, 150)], "#241812"); p.shade([(60, 118), (74, 118), (84, 150), (50, 150)], "#ffe98a", 5)
    for x, y in ((26, 142), (44, 145)):
        p.oval(x, y, 9, 7, "#c8a468"); p.poly([(x - 3, y - 6), (x + 3, y - 6), (x + 5, y - 11), (x - 5, y - 11)], "#c8a468"); p.rect(x - 4, y - 7, 9, 2, "#8a6434"); p.rect(x - 4, y - 14, 5, 4, "#5cb86a"); p.rect(x, y - 13, 5, 3, "#8ad89a")
    p.line([(66, 146), (80, 122)], "#a8683a", 2); p.poly([(60, 144), (68, 148), (64, 154), (57, 150)], "#c4ccd8")
    return p


def budapest():
    p = Poster(103)
    p.sky(["#f0a8b8", "#f8d0d0", "#fff0e8"], 0, 70)
    p.poly([(0, 78), (0, 34), (14, 16), (28, 40), (40, 30), (52, 46)] + [(66, 28), (80, 10), (92, 30), (100, 24), (100, 78)], "#c8a8c0"); p.poly([(14, 16), (21, 28), (14, 27), (8, 25)], "#ffffff"); p.poly([(80, 10), (87, 22), (80, 21), (74, 19)], "#ffffff")
    # hotel, strictly symmetric
    w1, w2, d = "#ff9ab8", "#ffc0d0", "#c85a7e"
    p.rect(12, 52, 76, 50, w1); p.rect(38, 40, 24, 62, w2); p.rect(12, 46, 14, 56, w2); p.rect(74, 46, 14, 56, w2)
    for x in (12, 74):
        p.poly([(x - 1, 46), (x + 14, 46), (x + 11, 36), (x + 2, 36)], d); p.line([(x + 6, 36), (x + 6, 30)], d)
    p.poly([(36, 40), (63, 40), (58, 28), (41, 28)], d); p.oval(49.5, 28, 5, 5, "#e8a01e"); p.line([(49, 22), (49, 14)], d); p.poly([(50, 14), (56, 16), (50, 18)], "#b03a5e"); p.rect(26, 49, 48, 3, "#ffffff"); p.rect(10, 100, 80, 3, "#ffffff")
    for y in (56, 68, 80):
        for x in (15, 20, 29, 34, 42, 48, 54, 62, 67, 77, 82):
            p.rect(x, y, 3, 7, "#8a3a5a"); p.rect(x, y, 3, 1, "#ffffff"); p.rect(x, y + 5, 3, 2, "#ffd86a") if (x + y) % 3 == 0 else None
    p.rect(44, 90, 12, 11, "#8a2a4a"); p.rect(49, 90, 1, 11, "#e8a01e"); p.poly([(40, 90), (60, 90), (56, 86), (44, 86)], "#b03a5e")
    # funicular on its slope
    p.poly([(0, 104), (100, 104), (100, 150), (0, 150)], "#f4e4ec"); p.shade([(0, 116), (100, 110), (100, 150), (0, 150)], "#d8b8cc", 6)
    p.line([(58, 104), (92, 150)], "#8a5a6a", 2); p.line([(64, 104), (100, 150)], "#8a5a6a", 2)
    for i in range(9):
        p.line([(60 + i * 4, 106 + i * 5), (66 + i * 4, 106 + i * 5)], "#a87a8a")
    p.poly([(66, 110), (80, 110), (84, 126), (70, 126)], "#d8302e"); p.poly([(68, 113), (73, 113), (75, 119), (70, 119)], "#ffe8a0"); p.poly([(75, 113), (80, 113), (82, 119), (77, 119)], "#ffe8a0"); p.rect(66, 109, 15, 2, "#8a1a24")
    # lobby boy with a cake box
    v = "#7a3aa8"
    p.poly([(16, 144), (18, 118), (32, 118), (34, 144)], v); p.rect(18, 143, 6, 7, "#4a1f6a"); p.rect(26, 143, 6, 7, "#4a1f6a"); p.oval(25, 109, 6, 7, "#f0c8a8"); p.rect(19, 98, 13, 6, v); p.rect(19, 102, 13, 2, "#ffcf4a"); p.dot(22, 109, INK); p.dot(27, 109, INK); p.rect(22, 113, 6, 1, INK); p.rect(24, 119, 1, 20, "#ffcf4a")
    for y in (122, 128, 134):
        p.dot(22, y, "#ffcf4a"); p.dot(28, y, "#ffcf4a")
    p.line([(32, 121), (42, 130)], v, 4); p.line([(18, 121), (12, 134)], v, 4)
    p.poly([(38, 130), (60, 130), (60, 146), (38, 146)], "#ff9ac0"); p.poly([(38, 130), (43, 125), (64, 125), (60, 130)], "#ffc8dc"); p.poly([(60, 130), (64, 125), (64, 141), (60, 146)], "#d86a96"); p.rect(48, 130, 2, 16, "#3a7ad0"); p.line([(48, 130), (52, 125)], "#3a7ad0", 2); p.oval(46, 126, 3, 2, None, "#3a7ad0"); p.oval(53, 125, 3, 2, None, "#3a7ad0")
    return p


def interstellar():
    p = Poster(104)
    p.rect(0, 0, W, H, "#04050e"); p.stars(110, 104)
    # black hole with its bent disc of light
    p.glow(50, 38, 44, "#a8501e", .55)
    p.oval(50, 38, 25, 25, None, "#ff9a3a", 3); p.oval(50, 38, 22, 22, None, "#ffe8b0", 2); p.oval(50, 38, 20, 20, "#000004")
    p.poly([(0, 40), (26, 36), (74, 36), (100, 40), (74, 43), (26, 43)], "#ff9a3a"); p.poly([(8, 40), (28, 38), (72, 38), (92, 40), (72, 41), (28, 41)], "#fff6d8")
    # round spaceship, a ring of capsules
    for i in range(12):
        a = i * pi / 6
        p.rect(round(80 + 8 * cos(a)) - 1, round(74 + 8 * sin(a)) - 1, 3, 3, "#e8ecf4" if i % 2 else "#a8b0c0")
    p.line([(74, 74), (86, 74)], "#c4ccd8"); p.line([(80, 68), (80, 80)], "#c4ccd8"); p.oval(80, 74, 2, 2, "#ffffff")
    # the giant wave behind and the corn field in front
    p.sky(["#0c2a4a", "#1f5a8a"], 96, 104)
    p.poly([(0, 112), (0, 74), (12, 82), (28, 92), (50, 100), (100, 104), (100, 112)], "#2a6a9a"); p.line([(0, 74), (12, 82), (28, 92), (50, 100), (100, 104)], "#d8f0fa")
    p.sky(["#c8902e", "#8a5a1e", "#3a2412"], 108, H)
    # shelf of books in the middle of the field, light through the gaps
    p.rect(34, 76, 34, 52, "#5a3420"); p.d.rectangle((34, 76, 67, 127), outline="#8a5a34"); p.r.seed(4)
    for y in (79, 91, 103, 115):
        x = 36
        while x < 64:
            w = p.r.randrange(2, 4)
            if p.r.random() < .2:
                p.rect(x, y, w, 10, "#ffe8a0")
            else:
                h = p.r.randrange(7, 11); p.rect(x, y + 10 - h, w, h, p.r.choice(["#a8302e", "#2a5a8a", "#3a7a4a", "#c8a05a", "#6a4a8a", "#d8c8a8"]))
            x += w
        p.rect(35, y + 10, 32, 2, "#8a5a34")
    p.shade([(38, 92), (62, 92), (92, 150), (14, 150)], "#ffe8a0", 3)
    # astronaut and a girl reaching out
    person(p, 20, 140, 32, "#e8ecf4", la=(-.18, -.42), ra=(.4, -.68), w=4); p.oval(20, 111, 5, 5, "#ffffff"); p.oval(21, 111, 3, 3, "#c8862e"); p.rect(13, 114, 4, 12, "#a8b0c0")
    person(p, 80, 138, 22, "#c83a3e", la=(-.45, -.72), ra=(.18, -.42), skirt=True, head="#6a3a20"); p.oval(80, 119, 2, 2, "#f0c8a0")
    for x in range(-2, 104, 5):
        h = 12 + (x * 7) % 9
        p.line([(x, 150), (x, 150 - h)], "#7a8a2e", 1); p.line([(x, 146 - h // 2), (x + 4, 141 - h // 2)], "#a8b04a"); p.line([(x, 148 - h // 2), (x - 4, 143 - h // 2)], "#8a9a3a"); p.rect(x, 146 - h, 2, 4, "#ffd23f")
    return p


def martian():
    p = Poster(105)
    p.sky(["#5a1f1a", "#a8402a", "#e07a3e", "#ffb87a"], 0, 84); p.oval(76, 22, 6, 6, "#fff2dc"); p.oval(20, 14, 2, 2, "#c8e0ff")
    p.poly([(0, 88), (0, 58), (16, 46), (30, 54), (44, 70), (60, 60), (78, 40), (94, 50), (100, 48), (100, 88)], "#8a3420"); p.poly([(78, 40), (94, 50), (100, 48), (100, 88), (84, 88), (86, 58)], "#5a2018")
    p.sky(["#d8682e", "#a8441e", "#6a2412"], 84, H)
    # habitat, rover tracks
    p.d.chord((6, 62, 46, 108), 180, 360, fill="#f4f0ec"); p.d.chord((24, 62, 46, 108), 270, 360, fill="#b8a8a8"); p.rect(6, 85, 41, 3, "#c8b8b0"); p.rect(22, 74, 8, 11, "#4a5a70"); p.oval(26, 70, 2, 2, "#ffe98a"); p.line([(40, 66), (44, 52)], "#c4ccd8"); p.oval(44, 50, 4, 2, "#e8ecf4")
    p.line([(70, 86), (62, 104), (80, 126), (70, 150)], "#8a3418", 2); p.line([(76, 86), (68, 104), (87, 126), (78, 150)], "#8a3418", 2)
    p.rect(64, 78, 18, 8, "#ffffff"); p.rect(66, 74, 9, 5, "#9ad8f0"); p.oval(68, 87, 3, 3, INK); p.oval(78, 87, 3, 3, INK)
    # beds of potatoes in the red soil
    for y, k in ((98, .8), (112, 1.1), (128, 1.4)):
        p.oval(26, y + 3, 34 * k * .8, 3 * k, "#5a2414")
        for i in range(4):
            x = 26 + (i - 1.5) * 13 * k
            for a in (-60, -90, -120):
                p.line([(x, y + 2), (x + 5 * k * cos(a * pi / 180) * 1.4, y + 2 + 8 * k * sin(a * pi / 180))], "#3fae4a", 2)
            for q in (-4, 0, 4):
                p.oval(x + q * k, y - 5 * k - abs(q) * -.4, 2 * k, 1.6 * k, "#6ad85a")
    # astronaut kneeling with a potato in his hand
    s, d = "#f4f0f0", "#b8b0bc"
    p.poly([(68, 140), (70, 116), (92, 116), (96, 140)], s); p.poly([(84, 116), (92, 116), (96, 140), (86, 140)], d); p.rect(88, 112, 10, 22, "#8a8494"); p.oval(79, 106, 11, 11, s); p.oval(76, 107, 8, 7, "#ff9a3a"); p.oval(74, 104, 3, 2, "#ffe0a8"); p.line([(72, 120), (60, 126), (52, 122)], s, 6); p.poly([(64, 140), (98, 140), (99, 150), (60, 150)], s); p.line([(66, 141), (96, 141)], "#e0602e", 2); p.rect(74, 122, 9, 6, "#e0602e"); p.oval(50, 121, 3, 3, d)
    p.oval(49, 115, 7, 5, "#c89a5a"); p.oval(47, 113, 3, 2, "#e8c08a"); p.dot(51, 116, "#7a5228"); p.dot(46, 116, "#7a5228"); p.dot(53, 113, "#7a5228")
    for x, y in ((12, 144), (26, 146), (38, 143)):
        p.oval(x, y, 5, 3, "#c89a5a"); p.dot(x - 1, y, "#7a5228"); p.dot(x + 2, y - 1, "#7a5228")
    return p


def inside_out():
    p = Poster(106)
    p.sky(["#3a1a6a", "#6a3aa8", "#b87ad8", "#ffc8e0"], 0, H)
    # head profile full of light, islands inside
    p.poly([(28, 104), (28, 84), (16, 68), (14, 44), (22, 22), (42, 10), (64, 12), (80, 26), (84, 46), (90, 58), (84, 62), (85, 74), (78, 82), (66, 82), (66, 104)], "#241048"); p.poly([(31, 104), (31, 83), (19, 67), (17, 45), (25, 25), (43, 14), (62, 16), (76, 28), (80, 46), (84, 57), (79, 60), (80, 72), (75, 78), (62, 78), (62, 104)], "#fff2c8")
    p.glow(48, 48, 30, "#ffd86a", .5)
    for x, y, c in ((34, 38, "#7ab8f0"), (62, 34, "#ff9ac0"), (30, 60, "#8ad87a"), (66, 58, "#ffb86a")):
        p.oval(x, y, 9, 3, c); p.poly([(x - 6, y + 2), (x + 6, y + 2), (x, y + 9)], "#8a6a9a")
    p.rect(32, 31, 4, 6, "#ffffff"); p.poly([(31, 31), (34, 27), (37, 31)], "#3a7ac8"); p.oval(62, 29, 4, 4, "#ff5a8a"); p.poly([(27, 58), (30, 50), (33, 58)], "#2f8a44"); p.line([(62, 57), (66, 50), (70, 57)], "#c8501e", 2)
    p.line([(48, 78), (48, 40)], "#b89ad8", 2); p.oval(48, 38, 7, 5, "#d8c8f0"); p.oval(48, 36, 4, 3, "#ffffff")
    for x, y, c in ((44, 60, "#ffe14a"), (52, 66, "#4a9af0"), (44, 72, "#ff4a4a"), (53, 54, "#5cd85a"), (43, 50, "#b77bff")):
        p.oval(x, y, 2, 2, c)
    # control desk with five glowing memory balls
    p.poly([(4, 118), (96, 118), (100, 150), (0, 150)], "#5a3a9a"); p.poly([(4, 118), (96, 118), (97, 122), (3, 122)], "#c8a8f0"); p.poly([(18, 128), (82, 128), (86, 146), (14, 146)], "#38206e")
    for i, x in enumerate(range(24, 78, 7)):
        p.oval(x, 133, 2, 2, ["#ff3b4f", "#ffe14a", "#3fdc7a", "#3fe0e8"][i % 4]); p.rect(x - 2, 139, 5, 3, "#8a6ac8")
    for x, c, l in ((12, "#4a9af0", "#c8e8ff"), (31, "#5cc84a", "#d8ffc8"), (50, "#ffd23f", "#fffbe0"), (69, "#f04a3a", "#ffd0c0"), (88, "#a86ae0", "#ecd8ff")):
        y = 104 if x == 50 else 108
        p.glow(x, y, 16, c, .7); p.oval(x, y, 9, 9, c); p.oval(x, y, 6, 6, l); p.oval(x, y, 4, 4, c); p.oval(x - 3, y - 4, 2, 2, "#ffffff")
    # what each ball shows: tear, broccoli, star, flame, eye
    p.poly([(12, 103), (15, 110), (9, 110)], "#ffffff"); p.oval(12, 110, 3, 2, "#ffffff"); p.oval(31, 106, 3, 2, "#1f7a2e"); p.rect(30, 108, 2, 4, "#1f7a2e"); sparkle(p, 50, 104, 4); p.poly([(66, 112), (66, 107), (69, 101), (72, 107), (72, 112)], "#ffe14a"); p.oval(88, 108, 3, 2, "#ffffff"); p.dot(88, 108, INK)
    return p


def minions():
    p = Poster(107)
    p.sky(["#3a8ae0", "#8ad0f8", "#e8f8ff"], 0, 92); rays(p, 50, 72, "#a8dcfa", 16, 150, .5, 5)
    # London and an underground lair below
    p.rect(8, 40, 9, 52, "#5a7ab0"); p.poly([(6, 40), (12, 26), (19, 40)], "#3a5a90"); p.oval(12, 46, 4, 4, "#fff6dc"); p.line([(12, 46), (12, 43)], INK); p.line([(12, 46), (14, 47)], INK)
    for x in (74, 88):
        p.rect(x, 48, 7, 44, "#5a7ab0"); p.poly([(x - 1, 48), (x + 3, 38), (x + 7, 48)], "#3a5a90")
    p.rect(68, 74, 32, 3, "#5a7ab0"); p.rect(76, 56, 14, 2, "#5a7ab0")
    # crowd of bananas wearing goggles and dungarees
    def banana(x, y, k, eyes, flip=1):
        pts = [(x - 5 * k * flip, y - 22 * k), (x - 2 * k * flip, y - 25 * k), (x + 6 * k * flip, y - 15 * k), (x + 8 * k * flip, y - 4 * k), (x + 4 * k * flip, y + 8 * k), (x - 5 * k * flip, y + 12 * k), (x - 8 * k * flip, y + 9 * k), (x - 2 * k * flip, y + 2 * k), (x - 1 * k * flip, y - 8 * k)]
        p.poly(pts, "#ffd92e"); p.line([pts[2], pts[3], pts[4]], "#d8a01e", max(1, round(k))); p.poly([(x - 6 * k * flip, y - 22 * k), (x - 2 * k * flip, y - 25 * k), (x - 4 * k * flip, y - 30 * k), (x - 7 * k * flip, y - 29 * k)], "#6a4a1e")
        p.poly([(x - 2 * k * flip, y + 1 * k), (x + 8 * k * flip, y - 2 * k), (x + 4 * k * flip, y + 8 * k), (x - 5 * k * flip, y + 12 * k), (x - 8 * k * flip, y + 9 * k)], "#2a5ab8")
        cx, cy = x + 3 * k * flip, y - 9 * k
        p.line([(cx - 6 * k, cy), (cx + 6 * k, cy)], INK, max(1, round(2 * k)))
        for e in ([0] if eyes == 1 else [-3, 3]):
            p.oval(cx + e * k, cy, 4 * k, 4 * k, "#8a92a4"); p.oval(cx + e * k, cy, 2.8 * k, 2.8 * k, "#ffffff"); p.oval(cx + e * k, cy, 1.2 * k, 1.4 * k, "#5a3420")
    for i, (x, y) in enumerate([(26, 78), (40, 74), (56, 76), (68, 80)]):
        banana(x, y, .7, 1 + i % 2, 1 if i % 2 else -1)
    p.sky(["#ffd86a", "#e8a83a"], 92, H); p.poly([(0, 92), (100, 92), (100, 95), (0, 95)], "#ffffff")
    banana(20, 120, 1.25, 2, -1); banana(80, 120, 1.25, 1); banana(48, 122, 1.7, 2)
    # crown, ray gun, teddy
    p.poly([(38, 80), (36, 68), (42, 74), (46, 64), (50, 74), (56, 68), (54, 80)], "#ffcf4a"); p.rect(38, 79, 17, 3, "#e8a01e"); p.dot(46, 71, "#ff3b4f"); p.dot(41, 77, "#3fa8ff"); p.dot(51, 77, "#3fdc7a")
    p.oval(16, 146, 6, 5, "#a8683a"); p.oval(16, 139, 4, 4, "#a8683a"); p.oval(13, 136, 2, 2, "#a8683a"); p.oval(19, 136, 2, 2, "#a8683a"); p.dot(15, 139, INK); p.dot(18, 139, INK); p.poly([(70, 142), (90, 138), (91, 142), (78, 146), (76, 150), (71, 150)], "#c4ccd8"); p.oval(93, 140, 2, 3, "#ff3b4f"); p.rect(78, 139, 3, 6, "#ff8a2e")
    return p


def la_la_land():
    p = Poster(108)
    p.sky(["#141a5a", "#3a2a8a", "#8a3a9a", "#e86a8a", "#ffb080"], 0, 96); p.stars(60, 50); moon(p, 82, 16, 7)
    # city lights in the valley
    p.poly([(0, 92), (30, 86), (62, 88), (100, 82), (100, 112), (0, 112)], "#2a1a5a"); p.r.seed(6)
    for _ in range(130):
        y = 90 + p.r.randrange(20); p.dot(p.r.randrange(W), y, p.r.choice(["#ffd86a", "#ffb86a", "#ff8a8a", "#fff6d0"]))
    p.poly([(0, 112), (40, 104), (100, 110), (100, 150), (0, 150)], "#3a2a5a"); p.sky(["#4a3a6e", "#2a1f48"], 112, H); p.line([(0, 112), (40, 104), (100, 110)], "#6a5a9a")
    # street lamp
    p.rect(14, 44, 3, 78, "#17122e"); p.rect(11, 120, 9, 4, "#17122e"); p.line([(15, 46), (24, 40), (28, 44)], "#17122e", 2); p.glow(28, 50, 17, "#fff2a0", .9); p.oval(28, 48, 4, 4, "#fff8d0"); p.poly([(23, 46), (33, 46), (28, 42)], "#17122e"); p.shade([(26, 52), (31, 52), (56, 130), (10, 130)], "#fff2a0", 3)
    # dancing pair, one leg kicked back each
    y, w = "#ffd92e", "#ffffff"
    s = "#f0c09a"
    p.oval(56, 134, 28, 3, "#17122e")
    p.line([(46, 108), (44, 122), (46, 134)], s, 3); p.line([(47, 108), (34, 116), (26, 108)], s, 3); p.poly([(41, 84), (50, 84), (52, 96), (58, 112), (32, 116), (40, 96)], y); p.poly([(48, 98), (58, 112), (46, 114)], "#d8a81e"); p.oval(45, 76, 4, 5, s); p.poly([(40, 72), (46, 69), (50, 73), (44, 76), (40, 86), (37, 84)], "#a8401e"); p.line([(48, 86), (58, 90)], s, 2); p.line([(42, 86), (32, 78), (24, 72)], s, 2)
    p.line([(68, 106), (68, 120), (66, 134)], "#2a2a4a", 4); p.line([(69, 106), (80, 114), (90, 108)], "#2a2a4a", 4); p.poly([(62, 82), (74, 82), (73, 106), (64, 106)], w); p.line([(67, 83), (67, 97)], INK, 2); p.oval(67, 74, 4, 5, s); p.poly([(62, 73), (64, 67), (71, 67), (73, 74), (69, 71)], "#5a3a24"); p.line([(63, 85), (54, 90)], w, 3); p.line([(73, 85), (84, 77), (92, 70)], w, 3)
    # piano keys run through the bottom, a trail of notes and a film reel
    p.poly([(0, 142), (100, 136), (100, 150), (0, 150)], "#ffffff")
    for i in range(15):
        x = i * 7; p.line([(x, 142 - x * .06), (x, 150)], "#8a84a0")
        if i % 7 not in (2, 6):
            p.rect(x + 5, round(141 - x * .06), 4, 6, INK)
    for x, yy, c in ((42, 30, "#3fe0e8"), (54, 42, "#ff7fd0"), (64, 26, "#ffe14a"), (76, 40, "#ffffff"), (90, 34, "#3fdc7a")):
        p.oval(x, yy, 2, 1.6, c); p.line([(x + 2, yy), (x + 2, yy - 8), (x + 5, yy - 6)], c)
    return p


def zootopia():
    p = Poster(109)
    p.sky(["#4ab0f0", "#a8e0f8", "#fff2d0"], 0, 96)
    # city of climates: ice, desert, rain forest
    p.poly([(0, 92), (0, 40), (8, 30), (14, 44), (20, 34), (28, 60), (30, 92)], "#c8ecfa"); p.poly([(8, 30), (14, 44), (10, 60), (4, 46)], "#ffffff"); p.poly([(72, 92), (72, 52), (76, 40), (82, 48), (88, 32), (96, 44), (100, 40), (100, 92)], "#e8a85a"); p.oval(88, 34, 4, 4, "#ffd86a")
    for x, w, h, c in ((30, 9, 48, "#7a8ac8"), (40, 11, 64, "#5a6ab0"), (52, 9, 54, "#8a9ad8"), (62, 10, 42, "#6a7ac0")):
        p.rect(x, 92 - h, w, h, c); p.d.chord((x, 92 - h - w / 2, x + w - 1, 92 - h + w / 2), 180, 360, fill=c)
        for y in range(96 - h, 90, 5):
            for q in range(2, w - 1, 3):
                p.rect(x + q, y, 1, 3, "#ffe8a0")
    for x in (24, 74):
        p.oval(x, 78, 7, 6, "#3fae5a"); p.rect(x, 82, 2, 12, "#6a4a34")
    p.sky(["#c8b8a0", "#9a8a7a"], 92, H); p.poly([(0, 92), (100, 92), (100, 95), (0, 95)], "#fff2dc")
    # fox, leaning, paws in pockets
    f, d, c = "#e8702a", "#a8401a", "#ffe8c8"
    p.poly([(58, 142), (59, 100), (84, 100), (86, 142)], "#c89a3a"); p.poly([(66, 100), (76, 100), (71, 116)], "#e8d8a0"); p.poly([(70, 102), (73, 102), (74, 122), (71, 126), (68, 122)], "#8a2a5a"); p.rect(59, 126, 26, 16, "#8a7a5a"); p.line([(60, 102), (54, 116), (60, 126)], "#c89a3a", 5); p.line([(84, 102), (90, 116), (84, 126)], "#c89a3a", 5); p.line([(86, 138), (96, 130), (98, 118)], f, 6); p.oval(98, 115, 3, 4, d); p.rect(62, 142, 7, 7, d); p.rect(75, 142, 7, 7, d)
    p.oval(71, 84, 13, 12, f); p.poly([(59, 80), (57, 62), (68, 74)], f); p.poly([(83, 80), (86, 62), (75, 74)], f); p.poly([(60, 76), (59, 67), (65, 74)], d); p.poly([(82, 76), (84, 67), (78, 74)], d); p.poly([(59, 88), (70, 84), (71, 97), (64, 96)], c); p.poly([(84, 88), (72, 84), (71, 97), (79, 96)], c); p.poly([(64, 90), (78, 90), (71, 98)], c); p.oval(71, 91, 2, 1.6, INK); p.rect(63, 82, 5, 1, d); p.rect(75, 82, 5, 1, d); p.dot(66, 83, INK); p.dot(65, 83, "#5cc84a"); p.dot(77, 83, INK); p.dot(76, 83, "#5cc84a")
    # small rabbit in blue with a badge and a carrot pen
    r, rd = "#b0b0c0", "#8a8a9e"
    p.poly([(24, 142), (25, 118), (43, 118), (44, 142)], "#3a5ab0"); p.rect(24, 131, 20, 2, INK); p.oval(38, 123, 2, 2, "#ffcf4a"); p.rect(26, 142, 6, 7, "#2a3a7a"); p.rect(36, 142, 6, 7, "#2a3a7a"); p.oval(34, 107, 10, 10, r); p.oval(34, 112, 6, 4, "#ffffff"); p.poly([(28, 100), (22, 78), (28, 76), (33, 98)], r); p.poly([(35, 98), (38, 75), (44, 77), (41, 100)], r); p.line([(27, 96), (25, 81)], "#ffb0c0", 1); p.line([(39, 96), (41, 80)], "#ffb0c0", 1); p.oval(30, 105, 2, 2.4, "#ffffff"); p.oval(39, 105, 2, 2.4, "#ffffff"); p.dot(30, 105, "#6a3aa8"); p.dot(38, 105, "#6a3aa8"); p.oval(34, 110, 1.4, 1, "#ff7a9a"); p.line([(26, 120), (17, 126)], "#3a5ab0", 4); p.line([(18, 128), (12, 114)], "#ff8a2e", 3); p.line([(11, 113), (8, 108)], "#3fae54", 2)
    # sloth's stamp and ice lolly in shape of a paw
    p.oval(9, 138, 5, 5, "#e03a3a"); 
    for x, y in ((4, 131), (8, 129), (13, 131)):
        p.oval(x, y, 1.6, 2, "#e03a3a")
    p.rect(8, 143, 2, 7, "#f0d8a0")
    return p


def moana():
    p = Poster(110)
    p.sky(["#ff7a5a", "#ffb06a", "#ffe8a8"], 0, 66); p.oval(70, 46, 15, 15, "#fff8dc")
    # sleeping island in the shape of a lying woman, leafy
    p.poly([(0, 66), (4, 56), (12, 50), (20, 54), (26, 60), (36, 52), (46, 50), (56, 58), (70, 62), (84, 66)], "#3a8a5a"); p.oval(12, 55, 8, 5, "#5ab86a"); p.oval(42, 55, 9, 4, "#5ab86a")
    # wave that opens like a hand, boat rides it
    p.sky(["#2ac0c8", "#1590b8", "#0f5a98", "#0a3468"], 66, H)
    p.poly([(100, 60), (86, 40), (70, 30), (54, 32), (48, 40), (56, 40), (54, 48), (66, 46), (78, 58), (84, 80), (78, 104), (100, 110)], "#1fb0cc"); p.line([(100, 60), (86, 40), (70, 30), (54, 32), (48, 40)], "#ffffff", 2); p.line([(56, 40), (54, 48), (66, 46), (78, 58), (84, 80), (78, 104)], "#a8f4f0", 2); p.line([(94, 66), (82, 48), (70, 40)], "#5ae0e0", 2)
    p.poly([(14, 104), (60, 98), (66, 92), (62, 106), (20, 112)], "#8a4a2a"); p.line([(14, 104), (60, 98), (66, 92)], "#e0a05a"); p.line([(8, 114), (54, 110)], "#6a3420", 3); p.line([(22, 108), (18, 115)], "#6a3420", 2); p.line([(48, 104), (46, 112)], "#6a3420", 2); p.line([(36, 101), (38, 48)], "#6a3420", 2); p.poly([(38, 46), (12, 62), (16, 94), (37, 96)], "#fff2dc"); p.poly([(38, 46), (12, 62), (15, 64), (38, 52)], "#d8703a")
    for a in range(0, 330, 14):  # red spiral on the sail
        r = 1 + a / 40; p.dot(round(26 + r * cos(a * pi / 90)), round(77 + r * sin(a * pi / 90)), "#d8402e"); p.dot(round(27 + r * cos(a * pi / 90)), round(77 + r * sin(a * pi / 90)), "#d8402e")
    person(p, 52, 100, 26, "#c8402e", la=(.42, -.5), ra=(-.5, -.62), w=3, head="#1a1018"); p.oval(53, 77, 2, 3, "#a86a44"); p.poly([(49, 74), (55, 73), (50, 90), (45, 88)], "#1a1018"); p.line([(62, 84), (66, 108)], "#8a5a34", 2)
    # chicken on board, glowing green stone and giant hook under water
    p.oval(27, 100, 3, 3, "#ff8a3a"); p.oval(29, 96, 2, 2, "#ff8a3a"); p.dot(29, 93, "#ff2a3e"); p.dot(30, 95, "#ffffff"); p.line([(24, 99), (21, 95)], "#3fa8c8", 2)
    p.glow(28, 132, 18, "#5cf0a0", .7); p.oval(28, 132, 8, 8, "#1f8a5a"); p.oval(28, 132, 7, 7, "#3fdc8a"); p.d.arc((23, 127, 33, 137), 0, 270, fill="#d8ffe8", width=1); p.d.arc((25, 129, 31, 135), 90, 360, fill="#d8ffe8", width=1)
    p.line([(92, 118), (86, 132), (74, 144), (62, 142), (58, 132)], "#fff2dc", 6); p.poly([(56, 134), (55, 122), (64, 130)], "#fff2dc"); p.line([(92, 118), (90, 124)], "#c8501e", 6); p.line([(84, 134), (80, 138)], "#8a7a6a"); p.line([(78, 140), (74, 143)], "#8a7a6a")
    for x, y in ((46, 124), (50, 146), (10, 142)):
        p.poly([(x, y), (x + 5, y - 2), (x + 8, y), (x + 11, y - 2), (x + 11, y + 2), (x + 8, y), (x + 5, y + 2)], "#ffb84a")
    return p


def coco():
    p = Poster(111)
    p.sky(["#1a0f4a", "#4a1f7a", "#a83a8a", "#ff7a5a"], 0, 100); p.stars(40, 50)
    # tower city with lights
    p.r.seed(8)
    for x, h in ((0, 44), (10, 62), (22, 50), (70, 58), (82, 74), (92, 52)):
        p.rect(x, 100 - h, 11, h, "#2a1458")
        for _ in range(h // 4):
            p.rect(x + 1 + p.r.randrange(8), 102 - h + p.r.randrange(h - 4), 2, 2, p.r.choice(["#ffd23f", "#3fe0e8", "#ff7fd0", "#5cf07a"]))
        p.d.chord((x, 95 - h, x + 10, 106 - h), 180, 360, fill="#3f1f7a")
    # bridge of orange petals
    p.poly([(42, 92), (58, 92), (76, 118), (100, 150), (0, 150), (24, 118)], "#ff8a1e")
    for _ in range(260):
        y = 93 + int(57 * p.r.random() ** .8); hw = 8 + (y - 92) * .74
        x = 50 + (p.r.random() * 2 - 1) * hw
        p.dot(x, y, p.r.choice(["#ffc42e", "#ffe14a", "#e8600e", "#ffb04a"]))
    # string of paper flags
    for x in range(2, 100, 12):
        y = 6 + round(5 * sin(x * pi / 100)); p.rect(x, y, 9, 8, ["#ff5fb0", "#3fe0e8", "#ffe14a", "#5cf07a"][x // 12 % 4]); p.rect(x + 2, y + 3, 2, 2, "#1a0f4a"); p.rect(x + 5, y + 3, 2, 2, "#1a0f4a")
    # boy with a guitar and red hood, tall skeleton with straw hat
    b = "#fff6e4"
    p.line([(62, 120), (60, 134), (58, 146)], b, 2); p.line([(67, 120), (70, 134), (72, 146)], b, 2); p.poly([(56, 98), (72, 98), (70, 122), (59, 122)], "#6a2a7a"); p.rect(62, 98, 5, 24, b)
    for y in range(101, 120, 4):
        p.line([(60, y), (69, y)], "#8a7a8a")
    p.line([(57, 100), (48, 108), (52, 116)], b, 2); p.line([(71, 100), (82, 92), (84, 80)], b, 2); p.oval(64, 86, 8, 9, b); p.oval(61, 85, 2.4, 3, INK); p.oval(68, 85, 2.4, 3, INK); p.poly([(64, 89), (63, 91), (66, 91)], INK); p.line([(60, 94), (69, 94)], INK)
    for x in (62, 65, 68):
        p.dot(x, 95, INK)
    p.oval(64, 78, 13, 2, "#e8c06a"); p.poly([(57, 78), (59, 70), (70, 70), (72, 78)], "#e8c06a"); p.rect(57, 75, 15, 2, "#a8302e"); p.oval(61, 91, 1, 1, "#ff5fb0") ; p.oval(64, 81, 1, 1, "#ff8a1e")
    p.rect(30, 132, 5, 14, "#3a5a9a"); p.rect(38, 132, 5, 14, "#3a5a9a"); p.poly([(28, 114), (45, 114), (44, 134), (29, 134)], "#d8202e"); p.poly([(33, 114), (40, 114), (39, 132), (34, 132)], "#ffffff"); p.oval(36, 105, 7, 7, "#c88a5a"); p.oval(36, 101, 8, 4, INK); p.oval(33, 106, 1, 1.4, INK); p.oval(39, 106, 1, 1.4, INK); p.rect(34, 110, 5, 1, "#ffffff")
    p.oval(28, 126, 7, 6, "#ffffff"); p.oval(34, 124, 5, 5, "#ffffff"); p.oval(29, 126, 2, 2, INK); p.line([(36, 122), (54, 112)], "#5a3420", 2); p.rect(53, 109, 4, 4, "#ffcf4a"); p.line([(43, 116), (46, 114)], "#d8202e", 4)
    # tongue-lolling street dog with rainbow glow
    p.oval(88, 136, 7, 4, "#5a5a7a"); p.oval(80, 130, 4, 4, "#5a5a7a"); p.poly([(77, 131), (73, 133), (78, 134)], "#5a5a7a"); p.line([(75, 134), (74, 140)], "#ff7a9a", 2); p.dot(80, 129, "#ffe14a"); p.line([(82, 126), (86, 122)], "#5a5a7a", 2); p.line([(94, 134), (99, 126)], "#5a5a7a", 1)
    for x in (83, 87, 91, 94):
        p.line([(x, 138), (x, 146)], "#5a5a7a")
    return p


def bohemian():
    p = Poster(112)
    p.sky(["#1a0f3a", "#4a1f6a", "#8a2a6a"], 0, 110)
    # stadium lamps and light beams
    for x, a, c in ((8, 34, "#ffe98a"), (30, 48, "#ff9ac0"), (70, 52, "#8ad0ff"), (92, 66, "#ffe98a")):
        p.shade([(x - 2, 6), (x + 2, 6), (a + 14, 118), (a - 14, 118)], c, 4); p.oval(x, 5, 4, 3, "#ffffff")
    for x in range(0, 100, 5):
        p.rect(x, 0, 3, 2, "#fff6d0")
    # singer from behind in a yellow jacket, half microphone stand up
    y, d = "#ffd92e", "#c8961e"
    p.rect(39, 106, 9, 26, "#ffffff"); p.rect(53, 106, 9, 26, "#ffffff"); p.rect(39, 106, 2, 26, "#d8303e"); p.rect(60, 106, 2, 26, "#d8303e"); p.rect(37, 131, 11, 4, "#e8ecf4"); p.rect(53, 131, 11, 4, "#e8ecf4")
    p.poly([(35, 70), (65, 70), (62, 108), (38, 108)], y); p.shade([(52, 70), (65, 70), (62, 108), (54, 108)], d, 8); p.rect(38, 100, 25, 3, d)
    for x in (42, 57):
        p.line([(x, 72), (x, 98)], "#ffffff")
    p.line([(63, 74), (74, 56), (72, 34)], y, 8); p.line([(37, 74), (26, 86), (34, 98)], y, 8); p.oval(72, 30, 4, 4, "#e0a880"); p.oval(35, 99, 3, 3, "#e0a880")
    p.oval(50, 60, 8, 9, INK); p.rect(46, 66, 9, 5, "#e0a880"); p.line([(64, 40), (84, 14)], "#c4ccd8", 2); p.oval(86, 12, 3, 3, "#8a92a4")
    # sea of hands
    p.r.seed(5); p.sky(["#3a1a5a", "#170e2c"], 132, H)
    for i in range(46):
        x, h = p.r.randrange(0, 100), 6 + p.r.randrange(12)
        c = ["#241240", "#170c2c", "#33195a"][i % 3]; yb = 150
        p.line([(x, yb), (x + p.r.randrange(-2, 3), yb - h - 6)], c, 3); p.oval(x, yb - h - 7, 2, 2, c)
    # piano on the left with paper cups
    p.poly([(0, 104), (30, 104), (32, 112), (0, 112)], "#17131f"); p.rect(0, 110, 32, 4, "#ffffff")
    for x in range(1, 32, 4):
        p.rect(x + 2, 110, 2, 2, INK)
    p.rect(26, 114, 4, 22, "#17131f"); p.rect(0, 114, 24, 14, "#241c34")
    for x, c in ((3, "#d8303e"), (10, "#3a7ae0"), (17, "#d8303e"), (24, "#ffffff")):
        p.poly([(x, 95), (x + 5, 95), (x + 4, 104), (x + 1, 104)], "#ffffff"); p.rect(x, 97, 5, 4, c); p.oval(x + 2, 95, 2, .8, "#e8c06a")
    # red electric guitar and drum kit
    p.oval(84, 122, 11, 11, "#c4ccd8"); p.oval(84, 122, 9, 9, "#fff6e8"); p.oval(84, 122, 5, 5, "#ffcf4a"); p.oval(74, 105, 6, 4, "#a8283e"); p.oval(74, 103, 6, 2, "#ffffff"); p.oval(93, 105, 6, 4, "#a8283e"); p.oval(93, 103, 6, 2, "#ffffff"); p.oval(70, 92, 8, 1.6, "#ffcf4a"); p.line([(70, 92), (70, 130)], "#8a92a4"); p.oval(96, 90, 7, 1.6, "#ffcf4a")
    return p


def perfect_secret():  # Das perfekte Geheimnis
    p = Poster(113)
    p.sky(["#141a4a", "#2a2a6a", "#4a3a7a"], 0, 60)
    # window with a moon eclipse
    p.rect(20, 4, 60, 44, "#e8dcd0"); p.sky(["#0a0f2e", "#1f2a5a"], 7, 45, 23, 77); p.oval(50, 25, 13, 13, "#ff9a5a"); p.oval(54, 23, 12, 12, "#5a1f2a"); p.glow(50, 25, 19, "#ff9a5a", .4); p.rect(49, 4, 2, 6, "#e8dcd0"); p.rect(20, 46, 60, 3, "#c8b8a8")
    for x, y in ((28, 12), (72, 14), (30, 38), (70, 40)):
        p.dot(x, y, "#ffffff")
    p.rect(0, 0, 20, 60, "#3a2a5a"); p.rect(80, 0, 20, 60, "#3a2a5a"); p.rect(0, 49, W, 12, "#3a2a5a")
    p.line([(50, 49), (50, 58)], "#ffcf4a"); p.poly([(40, 66), (60, 66), (54, 57), (46, 57)], "#ffcf4a"); p.shade([(40, 66), (60, 66), (96, 122), (4, 122)], "#fff2a0", 4)
    # round table from above with seven plates and seven phones
    
    p.sky(["#4a2f5a", "#2a1a3e"], 61, H); p.shade([(40, 66), (60, 66), (100, 118), (0, 118)], "#fff2a0", 3)
    p.oval(50, 106, 46, 38, "#6a3a24"); p.oval(50, 104, 45, 37, "#c8864e"); p.oval(50, 104, 41, 33, "#d89a60")
    for i in range(7):
        a = (i * 360 / 7 - 90) * pi / 180
        x, y = 50 + 31 * cos(a), 104 + 24 * sin(a)
        p.oval(x, y, 8, 6, "#ffffff"); p.oval(x, y, 5, 4, "#e8dce8"); p.oval(x, y, 3, 2, ["#e05a3a", "#5cae4a", "#ffc84a"][i % 3])
        p.line([(x - 10, y - 3), (x - 10, y + 3)], "#c4ccd8"); p.line([(x + 10, y - 3), (x + 10, y + 3)], "#c4ccd8")
        gx, gy = 50 + 42 * cos(a), 104 + 33 * sin(a)
        p.oval(gx, gy, 2, 2, "#a8203e"); p.oval(gx, gy, 2, 2, None, "#ffd8e0")
    for i in range(7):
        a = (i * 360 / 7 - 64) * pi / 180
        x, y = 50 + 14 * cos(a), 104 + 11 * sin(a)
        c = ["#3fe0e8", "#ff5fb0", "#ffe14a", "#5cf07a", "#b77bff", "#ff8a3a", "#3fa8ff"][i]
        p.rect(round(x) - 3, round(y) - 4, 6, 9, INK); p.rect(round(x) - 2, round(y) - 3, 4, 7, c)
        if i % 2 == 0:
            p.glow(x, y, 8, c, .4); p.rect(round(x) - 2, round(y) - 1, 4, 2, "#ffffff")
    # speech bubbles and a heart with a crack rise from phones
    for x, y, c in ((14, 72, "#ff5fb0"), (84, 74, "#3fe0e8")):
        p.rect(x - 8, y - 6, 17, 11, c); p.poly([(x - 2, y + 5), (x + 4, y + 5), (x + 2, y + 10)], c)
    p.oval(12, 71, 3, 3, "#ffffff"); p.oval(17, 71, 3, 3, "#ffffff"); p.poly([(9, 72), (20, 72), (14, 78)], "#ffffff"); p.line([(14, 69), (13, 72), (15, 74), (14, 77)], "#ff5fb0"); p.rect(83, 69, 2, 5, INK); p.rect(83, 76, 2, 1, INK)
    # lipstick, ring and hands at the edge
    p.poly([(0, 140), (10, 132), (18, 130), (20, 134), (10, 142), (4, 150), (0, 150)], "#f0c09a"); p.oval(14, 132, 2, 2, "#ffcf4a"); p.poly([(100, 142), (90, 134), (82, 132), (80, 136), (90, 144), (96, 150), (100, 150)], "#a86a44"); p.dot(81, 134, "#ff3b5a"); p.dot(82, 133, "#ff3b5a")
    return p


def soul():
    p = Poster(114)
    # above: the great beyond, below: New York
    p.sky(["#0f0f3a", "#1f2a6a", "#3a5ab8", "#8ac8f0"], 0, 88); p.stars(70, 60)
    p.glow(50, 14, 30, "#ffffff", .9); p.oval(50, 14, 8, 8, "#ffffff")
    # stairway of piano keys up to the light
    for i in range(16):
        t = i / 15; y = 92 - t * 72; w = 20 * (1 - t) + 4; h = 5.4 * (1 - t) + 1.4; x = 50 + 16 * sin(t * 4.2)
        p.rect(round(x - w / 2), round(y), round(w), max(1, round(h)), "#ffffff"); p.rect(round(x - w / 2), round(y + h) - 1, round(w), 1, "#8ab0e0")
        if i % 7 not in (2, 6):
            p.rect(round(x - w / 2), round(y - 1), max(2, round(w * .5)), max(1, round(h * .5)), "#17131f")
    # small glowing souls climbing, one with hat and glasses turns round
    for x, y, r in ((58, 56, 3), (64, 44, 2), (58, 34, 2), (44, 24, 1)):
        p.glow(x, y, r * 3, "#8affe8", .8); p.oval(x, y, r, r * 1.2, "#c8fff4"); p.poly([(x - r, y), (x + r, y), (x + r * .6, y + r * 2.4), (x - r * .6, y + r * 2.4)], "#8af0e0")
    p.glow(46, 74, 14, "#8affe8", .8); p.oval(46, 72, 6, 6, "#c8fff4"); p.poly([(40, 72), (52, 72), (50, 84), (42, 84)], "#8af0e0"); p.oval(46, 67, 9, 1.6, "#4a6ab8"); p.rect(41, 62, 11, 5, "#4a6ab8"); p.oval(44, 73, 2, 2, None, "#2a4a8a"); p.oval(49, 73, 2, 2, None, "#2a4a8a"); p.line([(44, 77), (48, 77)], "#2a4a8a")
    # street at autumn dusk with jazz club stairs
    p.sky(["#ff9a5a", "#c86a5a", "#6a3a5a"], 92, H)
    for x, h, c in ((0, 40, "#8a3a34"), (18, 30, "#a84a3a"), (68, 34, "#a84a3a"), (84, 44, "#8a3a34")):
        p.rect(x, 132 - h, 17, h, c)
        for y in range(136 - h, 128, 8):
            p.rect(x + 3, y, 4, 5, "#ffd86a"); p.rect(x + 10, y, 4, 5, "#5a2a34")
    p.rect(0, 132, W, 18, "#4a3a4e"); p.rect(0, 132, W, 2, "#8a7a8e")
    p.poly([(38, 108), (62, 108), (62, 114), (38, 114)], "#2a5ab8"); p.d.rectangle((38, 108, 61, 114), outline="#ffcf4a"); p.oval(46, 112, 1.6, 1.2, "#ffffff"); p.line([(47, 112), (47, 109)], "#ffffff"); p.oval(54, 112, 1.6, 1.2, "#ffffff"); p.line([(55, 112), (55, 109)], "#ffffff"); p.poly([(42, 132), (42, 116), (58, 116), (58, 132)], "#241828"); p.shade([(42, 116), (58, 116), (66, 150), (34, 150)], "#ffb84a", 7)
    # pianist in turtleneck and hat at a grand piano, cat, maple leaf
    p.poly([(56, 128), (90, 126), (96, 132), (94, 138), (56, 138)], "#17131f"); p.poly([(64, 127), (92, 112), (94, 128)], "#241c30"); p.rect(52, 136, 14, 2, "#ffffff"); p.rect(60, 138, 2, 11, "#17131f"); p.rect(88, 138, 2, 11, "#17131f")
    p.poly([(34, 146), (36, 124), (48, 124), (50, 146)], "#2a2a4a"); p.oval(42, 116, 5, 6, "#6a4030"); p.oval(42, 111, 8, 1.6, "#17131f"); p.rect(37, 105, 11, 6, "#17131f"); glasses(p, 44, 116, 1.5, "#ffffff", "#ffffff"); p.line([(46, 128), (56, 135)], "#2a2a4a", 3); p.rect(32, 146, 18, 3, "#6a3a28")
    feline(p, 16, 148, .8, "#8a7a94"); p.poly([(76, 100), (79, 96), (82, 100), (86, 99), (83, 104), (79, 108), (75, 104), (72, 101)], "#ffb03a"); p.line([(79, 107), (78, 111)], "#a8501e")
    return p


def dune():
    p = Poster(115)
    p.sky(["#c86a3a", "#e89a4e", "#ffcf8a", "#fff0cc"], 0, 88); p.oval(26, 20, 8, 8, "#fff8e8"); p.oval(42, 13, 4, 4, "#ffe8c8")
    # gigantic worm rises, round mouth full of fine teeth
    b, d, l = "#a8683e", "#6a3a26", "#d89a62"
    p.poly([(30, 106), (32, 70), (38, 46), (50, 34), (66, 30), (82, 36), (92, 50), (94, 74), (92, 106)], b); p.shade([(74, 34), (92, 50), (94, 74), (92, 106), (76, 106), (80, 70)], d, 9)
    for y in range(74, 106, 7):
        p.line([(31, y), (50, y + 4), (74, y + 4), (93, y)], d); p.line([(31, y + 1), (50, y + 5), (62, y + 5)], l)
    p.oval(62, 54, 25, 21, l); p.oval(62, 55, 23, 19, d); p.oval(62, 56, 18, 14, "#3a1a14"); p.oval(62, 57, 10, 7, "#170a0a")
    for i in range(40):
        a = i * pi / 20
        p.line([(62 + 21 * cos(a), 55 + 17 * sin(a)), (62 + (13 + i % 2 * 2) * cos(a), 56 + (9 + i % 2) * sin(a))], "#fff2dc")
    # dunes and dust
    for x, y, r in ((26, 104, 14), (46, 108, 16), (74, 108, 17), (96, 104, 13)):
        cloud(p, x, y, r, "#f0c890", "#c8905a")
    p.poly([(0, 108), (20, 102), (52, 112), (82, 104), (100, 108), (100, 150), (0, 150)], "#e0a05a"); p.poly([(0, 128), (30, 112), (44, 116), (70, 132), (100, 122), (100, 150), (0, 150)], "#b86a3a"); p.poly([(30, 112), (44, 116), (70, 132), (50, 150), (24, 150)], "#e8ac68"); p.line([(0, 128), (30, 112), (44, 116), (70, 132)], "#ffe0a8"); p.shade([(60, 134), (100, 124), (100, 150), (50, 150)], "#7a4028", 8)
    # flying machine with dragonfly wings
    p.poly([(6, 48), (12, 44), (26, 46), (28, 49), (10, 51)], "#3a3038"); p.rect(9, 46, 3, 2, "#9ad8f0")
    for s in (-1, 1):
        p.line([(16, 45), (24, 45 + s * 9 - 3)], "#5a4a4a"); p.line([(14, 45), (6, 45 + s * 9 - 3)], "#5a4a4a"); p.line([(18, 45), (31, 45 + s * 6 - 2)], "#8a7a74")
    # two wanderers in suits and capes, thumper in the sand
    for x, y, h in ((30, 124, 28), (42, 126, 25)):
        person(p, x, y, h, "#241a22", la=(-.16, -.42), ra=(.16, -.42)); p.poly([(x - 3, y - h * .8), (x + 3, y - h * .8), (x + 9, y - h * .2), (x + 12, y - h * .28), (x + 7, y - h * .1), (x - 5, y - h * .1)], "#4a3430"); p.dot(x + 1, round(y - h * .92), "#3fc8ff")
    p.line([(31, 100), (31, 94)], "#241a22"); p.line([(38, 126), (36, 96)], "#241a22")
    p.line([(80, 142), (80, 124)], "#3a3038", 3); p.rect(77, 121, 7, 4, "#8a7a74"); p.oval(80, 143, 9, 2, None, "#ffe0a8"); p.oval(80, 143, 14, 4, None, "#e0a05a")
    p.oval(16, 143, 3, 2, "#5a4a4a"); p.oval(13, 141, 1.6, 1.6, "#5a4a4a"); p.line([(12, 139), (11, 136)], "#5a4a4a"); p.line([(14, 139), (15, 136)], "#5a4a4a"); p.line([(19, 144), (25, 142)], "#5a4a4a")
    return p


def barbie():
    p = Poster(116)
    p.sky(["#4ac8f8", "#a8e8fc", "#ffd8ec"], 0, 90); cloud(p, 18, 16, 11); cloud(p, 80, 12, 10); p.oval(52, 20, 8, 8, "#fff2a0")
    palm(p, 6, 92, 60, "#e86aa8", "#2ab89a", 5, "#7ae8c8"); palm(p, 95, 92, 54, "#e86aa8", "#2ab89a", -5, "#7ae8c8")
    # open dream house with a slide
    k, h, l = "#ff5fb0", "#ff2a90", "#ffc0e0"
    p.rect(22, 36, 48, 56, l); p.rect(20, 34, 52, 3, h); p.rect(20, 54, 52, 3, h); p.rect(20, 73, 52, 3, h); p.rect(20, 91, 52, 3, h)
    for x in (20, 45, 70):
        p.rect(x, 34, 2, 60, k)
    p.poly([(24, 34), (34, 24), (58, 24), (68, 34)], k); p.oval(46, 30, 3, 3, "#ffffff")
    p.rect(26, 46, 14, 5, "#ffffff"); p.rect(26, 43, 5, 4, k); p.rect(25, 50, 16, 4, h); p.rect(50, 40, 10, 12, "#ffffff"); p.oval(55, 44, 3, 3, "#9ae8ff"); p.rect(50, 49, 10, 5, k); p.rect(26, 62, 8, 11, "#ffffff"); p.rect(27, 64, 6, 4, "#ffe14a"); p.rect(36, 66, 7, 7, "#7ae8c8"); p.oval(58, 64, 5, 5, "#ffffff"); p.line([(58, 69), (58, 73)], "#ffffff", 2); p.oval(56, 60, 2, 3, "#ffd86a"); p.rect(28, 82, 12, 9, "#b77bff"); p.rect(52, 80, 12, 3, "#ffffff"); p.rect(57, 83, 2, 8, "#ffffff")
    p.line([(72, 56), (82, 66), (76, 78), (88, 92)], "#ffe14a", 5); p.line([(72, 54), (83, 65), (78, 77), (90, 91)], "#ffb0dc", 1)
    p.sky(["#ffb8dc", "#ff8ac4"], 94, H); p.poly([(0, 104), (100, 98), (100, 122), (0, 130)], "#ff5fb0"); p.line([(0, 117), (100, 110)], "#ffffff", 1)
    # convertible with blond ponytail and a fair man in the back seat
    p.oval(43, 104, 5, 6, "#ffd8b8"); p.poly([(38, 102), (42, 96), (50, 97), (58, 90), (64, 92), (58, 100), (50, 103), (48, 100)], "#ffe06a"); p.rect(38, 109, 12, 6, "#ffffff"); p.line([(39, 111), (48, 111)], INK); p.line([(38, 114), (49, 114)], INK); glasses(p, 41, 104, 1.6, "#ff2a90", "#ffffff"); p.line([(39, 111), (31, 105), (30, 98)], "#ffd8b8", 2)
    p.oval(64, 106, 4, 5, "#e8b088"); p.oval(65, 101, 5, 3, "#fff0a0"); p.rect(59, 110, 11, 5, "#5ac8f0"); p.rect(62, 109, 1, 1, "#ffffff")
    p.poly([(8, 124), (12, 114), (32, 113), (36, 116), (84, 115), (92, 118), (92, 132), (8, 132)], h); p.poly([(8, 124), (12, 114), (32, 113), (36, 116), (84, 115), (92, 118), (92, 121), (10, 121)], "#ff7ac4"); p.line([(28, 113), (34, 102)], "#ffffff", 2); p.rect(8, 129, 84, 2, "#ffffff"); p.rect(8, 121, 4, 3, "#fff6c0")
    for x in (24, 76):
        p.oval(x, 132, 7, 7, "#17131f"); p.oval(x, 132, 4, 4, "#ffffff"); p.oval(x, 132, 2, 2, k)
    # shoe on tiptoe, roller skate, heart
    p.poly([(10, 142), (18, 140), (28, 147), (30, 150), (22, 150), (15, 146), (13, 150), (11, 150)], "#ffffff"); p.oval(50, 143, 3, 3, h); p.oval(55, 143, 3, 3, h); p.poly([(47, 144), (58, 144), (52, 150)], h); p.poly([(76, 138), (84, 138), (84, 143), (92, 145), (92, 148), (76, 148)], "#ffe14a"); p.oval(79, 149, 2, 2, "#3fe0e8"); p.oval(89, 149, 2, 2, "#3fe0e8")
    return p


def luca():
    p = Poster(117)
    p.sky(["#4ab8f0", "#a8e4f8", "#fff0c8"], 0, 58); cloud(p, 22, 14, 11); cloud(p, 58, 10, 8)
    # coloured village climbing the bay
    p.poly([(46, 70), (54, 44), (70, 26), (100, 14), (100, 70)], "#6aa858")
    for x, y, w, h, c in ((54, 46, 10, 22, "#ff9a6a"), (64, 38, 10, 30, "#ffe08a"), (74, 30, 11, 38, "#ff7a7a"), (85, 24, 10, 44, "#ffc48a"), (94, 34, 8, 34, "#a8dcc0")):
        p.rect(x, y, w, h, c); p.poly([(x - 1, y), (x + w, y), (x + w / 2, y - 5)], "#c85a3a")
        for yy in range(y + 4, 64, 8):
            p.rect(x + 2, yy, 2, 4, "#3a7a6a"); p.rect(x + w - 4, yy, 2, 4, "#3a7a6a")
    p.rect(78, 12, 5, 18, "#ffe8c8"); p.poly([(77, 12), (80, 5), (84, 12)], "#c85a3a")
    # flying off a ramp on a home-made scooter
    p.poly([(0, 60), (18, 56), (30, 46), (30, 62), (0, 64)], "#a8703e"); p.line([(0, 60), (18, 56), (30, 46)], "#e0a868", 2)
    r = "#e8402e"
    p.oval(42, 38, 5, 5, INK); p.oval(42, 38, 2, 2, "#ffffff"); p.oval(64, 30, 5, 5, INK); p.oval(64, 30, 2, 2, "#ffffff"); p.poly([(36, 36), (38, 26), (50, 24), (52, 32), (48, 36)], r); p.poly([(50, 34), (60, 30), (60, 34), (52, 38)], r); p.line([(64, 30), (60, 12), (55, 10)], r, 3); p.poly([(58, 20), (63, 18), (66, 28), (61, 30)], r); p.rect(38, 23, 13, 3, "#6a4030"); p.oval(61, 13, 2, 2, "#fff2a0")
    for x, y, c, hr in ((49, 24, "#ffffff", "#5a3420"), (42, 24, "#ffe14a", "#8a4a24")):
        p.poly([(x - 3, y), (x + 4, y), (x + 4, y - 9), (x - 2, y - 9)], c); p.oval(x + 1, y - 13, 4, 4, "#f0b88a"); p.oval(x + 1, y - 16, 4, 2.4, hr)
    p.line([(52, 17), (56, 11)], "#f0b88a", 2); p.line([(42, 17), (34, 8)], "#f0b88a", 2)
    # under water: the same two as sea creatures
    p.sky(["#3ad0c8", "#1fa0b8", "#176a9a", "#123a6a"], 62, H)
    for x in range(W):
        p.dot(x, 62 + round(1.4 * sin(x / 4)), "#ffffff"); p.dot(x, 63 + round(1.4 * sin(x / 4)), "#a8f4e8")
    for x in (24, 56, 84):
        p.shade([(x, 64), (x + 8, 64), (x - 6, 140), (x - 20, 140)], "#8af0e0", 3)
    def sea(x, y, c, f, e, s):
        p.line([(x, y), (x - s * 14, y + 10), (x - s * 24, y + 6)], c, 7); p.poly([(x - s * 22, y + 8), (x - s * 32, y - 2), (x - s * 30, y + 8), (x - s * 33, y + 16)], f); p.oval(x + s * 2, y - 2, 7, 6, c); p.oval(x + s * 10, y - 9, 8, 8, c)
        for a in (-150, -120, -90, -60):
            p.poly([(x + s * 10 + 6 * cos(a * pi / 180), y - 9 + 6 * sin(a * pi / 180)), (x + s * 10 + 13 * cos((a - 6) * pi / 180), y - 9 + 13 * sin((a - 6) * pi / 180)), (x + s * 10 + 7 * cos((a + 20) * pi / 180), y - 9 + 7 * sin((a + 20) * pi / 180))], f)
        p.oval(x + s * 8, y - 10, 2.2, 2.6, "#ffffff"); p.oval(x + s * 14, y - 10, 2.2, 2.6, "#ffffff"); p.dot(round(x + s * 9), y - 10, e); p.dot(round(x + s * 14), y - 10, e); p.line([(x + s * 8, y - 5), (x + s * 13, y - 5)], "#ffffff"); p.line([(x + s * 4, y), (x + s * 14, y + 6)], c, 3); p.line([(x - s * 2, y + 3), (x + s * 2, y + 13)], c, 3)
        for q in range(3):
            p.dot(round(x - s * (4 + q * 6)), round(y + 3 + q * 3), f)
    sea(38, 92, "#3fc8a0", "#2a5ac8", INK, 1); sea(70, 118, "#b77bff", "#ff8a4a", INK, -1)
    # plate of green pasta sinking, gramophone, coral
    p.oval(18, 132, 13, 4, "#ffffff"); p.oval(18, 129, 9, 4, "#8ac84a"); p.line([(10, 129), (16, 126), (22, 130), (27, 127)], "#c8f07a", 1); p.line([(24, 128), (32, 118)], "#c4ccd8"); 
    for x in range(-2, 104, 9):
        p.oval(x, 150, 6, 5 + (x * 5) % 7, ["#5a3a7a", "#a8406a", "#2a5a8a"][x % 3])
    for x, y in ((58, 76), (62, 84), (26, 78), (90, 98)):
        p.oval(x, y, 1.6, 1.6, None, "#e8ffff")
    return p


def encanto():
    p = Poster(118)
    p.sky(["#1f2a7a", "#5a3a9a", "#e06a8a", "#ffc88a"], 0, 78); p.stars(24, 28)
    p.poly([(0, 84), (0, 50), (14, 30), (30, 54), (46, 40), (60, 56), (80, 28), (100, 52), (100, 84)], "#3a6a5a"); p.poly([(80, 28), (100, 52), (100, 84), (76, 84)], "#2a4a4a")
    # living house: roof tiles wave, colourful doors and flowers
    p.rect(16, 52, 68, 48, "#fff2dc"); p.rect(40, 36, 20, 18, "#fff2dc"); p.poly([(36, 38), (50, 26), (64, 38)], "#d8603a")
    for i, x in enumerate(range(10, 90, 5)):
        p.oval(x + 2, 52 - round(2 * sin(i * .9)), 3, 3, ["#d8603a", "#f08a5a"][i % 2])
    for x, y, c in ((20, 58, "#3fae8a"), (34, 58, "#ff5fb0"), (59, 58, "#3a7ae0"), (73, 58, "#ffb03a"), (20, 80, "#b77bff"), (73, 80, "#e0402e")):
        p.d.chord((x - 1, y - 2, x + 9, y + 9), 180, 360, fill="#ffd86a"); p.rect(x - 1, y + 3, 11, 14, "#ffd86a"); p.d.chord((x, y - 1, x + 8, y + 8), 180, 360, fill=c); p.rect(x, y + 3, 9, 14, c); p.dot(x + 7, y + 10, "#ffe98a"); p.oval(x + 4, y + 6, 1.6, 1.6, "#ffffff")
    p.rect(16, 76, 68, 2, "#3a7a9a")
    for x in range(16, 84, 3):
        p.rect(x, 72, 1, 4, "#3a7a9a")
    p.poly([(42, 100), (42, 84), (50, 78), (58, 84), (58, 100)], "#8a4a2a"); p.line([(50, 80), (50, 99)], "#5a2a1a"); p.oval(50, 44, 4, 5, "#ffd86a")
    # candle with a butterfly flame
    p.glow(50, 42, 16, "#ffe98a", .7); p.rect(48, 43, 4, 6, "#fff8e8"); p.oval(50, 39, 1.6, 3, "#ffa12e")
    p.sky(["#5aae4a", "#2f7a3e"], 100, H)
    for i in range(16):
        x = i * 7 - 2; c = ["#ff5fb0", "#ffe14a", "#ff7a3a", "#b77bff", "#ffffff"][i % 5]
        p.oval(x, 104 + (i % 3) * 3, 3, 2, "#2a8a44"); p.oval(x, 101 + (i % 3) * 3, 2, 2, c)
    # girl from behind with round glasses frame, embroidered skirt, arms wide
    s = "#a8704a"
    p.line([(46, 116), (32, 112), (22, 104)], "#ffffff", 4); p.line([(56, 116), (70, 112), (80, 104)], "#ffffff", 4); p.oval(21, 103, 2, 2, s); p.oval(81, 103, 2, 2, s); p.poly([(45, 114), (57, 114), (58, 128), (44, 128)], "#ffffff"); p.poly([(44, 126), (58, 126), (72, 146), (30, 146)], "#2a9a9a"); p.line([(33, 142), (69, 142)], "#ff5fb0", 2)
    for i, x in enumerate(range(37, 68, 5)):
        p.oval(x, 136, 1.4, 1.4, ["#ffe14a", "#ff5fb0", "#ffffff"][i % 3])
    p.oval(51, 105, 9, 9, "#241418"); p.oval(44, 107, 4, 5, "#241418"); p.oval(58, 107, 4, 5, "#241418"); p.oval(48, 99, 4, 3, "#241418"); p.oval(55, 99, 4, 3, "#241418"); p.rect(46, 146, 3, 4, s); p.rect(54, 146, 3, 4, s)
    # butterflies of gold light, toucan, capybara
    for x, y, k in ((18, 24, 2), (34, 16, 1.4), (70, 14, 1.8), (90, 78, 1.6), (8, 82, 1.6)):
        for q in (-1, 1):
            p.oval(x + q * 2 * k, y - k, 1.8 * k, 1.8 * k, "#ffd23f"); p.oval(x + q * 1.5 * k, y + 1.4 * k, 1.3 * k, 1.3 * k, "#ffa12e")
        p.line([(x, y - 2 * k), (x, y + 2 * k)], "#fff8d0")
    p.oval(88, 136, 9, 6, "#a8683a"); p.oval(80, 130, 5, 4, "#a8683a"); p.rect(75, 130, 5, 4, "#8a5230"); p.dot(80, 128, INK); p.oval(84, 126, 1.4, 1.4, "#8a5230"); p.rect(82, 140, 3, 5, "#8a5230"); p.rect(92, 140, 3, 5, "#8a5230"); p.oval(13, 134, 5, 7, INK); p.oval(13, 129, 3, 3, "#ffffff"); p.poly([(15, 126), (26, 129), (25, 133), (15, 131)], "#ffa12e"); p.dot(14, 128, "#3a7ae0"); p.line([(8, 143), (20, 143)], "#6a4430", 2)
    return p


def magic_animals():
    p = Poster(119)
    p.sky(["#2a2a7a", "#6a4ab0", "#ff9a8a", "#ffd8a0"], 0, 92); p.stars(24, 30)
    # old school with a clock tower
    p.rect(10, 50, 80, 42, "#c86a4a"); p.rect(42, 26, 16, 66, "#d8805a"); p.poly([(39, 27), (50, 8), (61, 27)], "#4a3a6a"); p.oval(50, 34, 5, 5, "#fff6dc"); p.line([(50, 34), (50, 30)], INK); p.line([(50, 34), (53, 35)], INK); p.poly([(7, 51), (14, 40), (42, 40), (42, 51)], "#4a3a6a"); p.poly([(58, 51), (58, 40), (86, 40), (93, 51)], "#4a3a6a")
    for y in (56, 72):
        for x in (15, 25, 35, 61, 71, 81):
            p.rect(x, y, 6, 9, "#ffffff"); p.rect(x + 1, y + 1, 4, 7, "#ffe08a"); p.line([(x + 3, y + 1), (x + 3, y + 7)], "#ffffff")
    p.poly([(44, 92), (44, 80), (50, 74), (56, 80), (56, 92)], "#5a2a3a"); p.rect(0, 92, W, 58, "#5a8a4a"); p.sky(["#6aa854", "#3a6a3e"], 92, H); p.poly([(44, 92), (56, 92), (80, 150), (20, 150)], "#e8cc98")
    # magic swirl over everything
    for i in range(90):
        a = i * .13; r = 48 - i * .4
        x, y = 50 + r * cos(a), 62 + r * .62 * sin(a)
        p.dot(round(x), round(y), ["#ffe98a", "#8affea", "#ff9ad8"][i % 3])
        if i % 9 == 0:
            sparkle(p, round(x), round(y), 2, "#fff6c0")
    # old bus of the animal dealer
    p.rect(2, 100, 36, 20, "#3a8a9a"); p.rect(2, 100, 36, 3, "#8ad8d8"); p.rect(2, 112, 36, 3, "#ffd23f")
    for x in (5, 14, 23):
        p.rect(x, 104, 7, 7, "#ffe8a0")
    p.dot(8, 108, INK); p.dot(10, 108, INK); p.oval(17, 109, 2, 2, "#6a4a34"); p.poly([(25, 110), (27, 105), (29, 110)], "#e0702e"); p.rect(32, 104, 5, 15, "#c8f0f0"); p.oval(10, 121, 4, 4, INK); p.oval(30, 121, 4, 4, INK); p.dot(10, 121, "#c4ccd8"); p.dot(30, 121, "#c4ccd8")
    # child with a talking fox, child with a turtle
    s = "#f0c09a"
    f, w, d = "#ff7a2a", "#fff2e0", "#a83e12"
    person(p, 72, 140, 38, "#e0402e", la=(-.24, -.52), ra=(.2, -.42), head=s); p.oval(72, 102, 6, 3, "#c8501e"); p.line([(67, 104), (65, 113)], "#c8501e", 2); p.line([(77, 104), (79, 113)], "#c8501e", 2); p.rect(68, 122, 9, 5, "#3a5a9a"); p.poly([(66, 112), (64, 124), (68, 124)], "#8a5a34")
    p.oval(52, 137, 8, 8, f); p.oval(50, 124, 7, 6, f); p.poly([(44, 122), (43, 112), (49, 118)], f); p.poly([(56, 122), (58, 112), (52, 118)], f); p.poly([(46, 126), (54, 126), (50, 131)], w); p.oval(50, 129, 1, 1, INK); p.dot(47, 123, INK); p.dot(53, 123, INK); p.oval(52, 139, 4, 5, w); p.line([(60, 142), (67, 138), (66, 130)], f, 5); p.oval(66, 128, 2, 2, w); p.rect(47, 144, 4, 3, d); p.rect(54, 144, 4, 3, d)
    person(p, 20, 146, 34, "#3a7ae0", la=(-.2, -.42), ra=(.3, -.5), head="#8a5436"); p.oval(20, 112, 6, 3, INK); p.oval(32, 131, 7, 5, "#3f8a3e"); p.d.chord((25, 125, 39, 137), 180, 360, fill="#7a5a2e"); p.line([(28, 130), (36, 130)], "#c8a45a"); p.oval(40, 131, 3, 2, "#6ac85a"); p.dot(41, 130, INK); p.poly([(26, 134), (24, 138), (29, 136)], "#6ac85a"); p.poly([(36, 134), (38, 138), (34, 136)], "#6ac85a")
    p.rect(32, 116, 13, 7, "#ffffff"); p.poly([(37, 123), (42, 123), (41, 126)], "#ffffff"); p.dot(35, 119, INK); p.dot(38, 119, INK); p.dot(41, 119, INK)
    p.line([(86, 128), (94, 122), (92, 114)], "#17131f", 2); p.oval(90, 110, 3, 3, "#17131f"); p.poly([(92, 109), (97, 111), (92, 112)], "#ffb03a"); p.poly([(84, 118), (92, 112), (94, 120), (86, 126)], "#17131f"); p.dot(90, 109, "#ffffff")
    return p


def wicked():
    p = Poster(120)
    p.sky(["#0f2a2a", "#1f5a4a", "#5ab87a", "#d8f0a0"], 0, 104)
    # emerald city on the horizon, yellow road
    p.glow(50, 78, 34, "#c8ffb0", .8)
    for x, h, w in ((30, 24, 6), (37, 36, 7), (46, 52, 9), (57, 38, 7), (66, 26, 6)):
        p.rect(x, 104 - h, w, h, "#1fae6a"); p.rect(x, 104 - h, 2, h, "#7af0a8"); p.d.chord((x - 1, 104 - h - w * .7, x + w, 104 - h + w * .7), 180, 360, fill="#3fdc8a"); p.line([(x + w // 2, 104 - h - w * .7), (x + w // 2, 98 - h - w * .7)], "#c8ffd0")
    p.poly([(0, 112), (22, 100), (78, 100), (100, 110), (100, 150), (0, 150)], "#2a6a44"); 
    for x in range(2, 100, 7):
        p.oval(x, 110 + (x * 3) % 9, 1.6, 1.6, ["#ff4a5a", "#ff7ac0"][x % 2])
    road = [(49, 100), (52, 100), (60, 112), (48, 122), (62, 134), (76, 150), (30, 150), (34, 134), (30, 120), (46, 110)]
    p.poly(road, "#ffd23f")
        
    p.shade(road, "#e8a82e", 6)
    # big half and half: black hat left, sparkling bubble right
    p.oval(24, 46, 25, 5, "#14141c"); p.poly([(12, 45), (18, 24), (16, 10), (28, 4), (26, 12), (32, 26), (36, 45)], "#14141c"); p.poly([(12, 45), (14, 38), (34, 38), (36, 45)], "#2f8a4a"); p.rect(22, 38, 5, 6, "#ffcf4a"); p.line([(18, 24), (15, 36)], "#4a4a5e")
    p.poly([(16, 50), (32, 50), (33, 62), (29, 71), (20, 71), (16, 62)], "#5cc85a"); p.poly([(12, 50), (17, 50), (15, 80), (8, 84)], "#14141c"); p.poly([(32, 50), (37, 50), (42, 84), (34, 80)], "#14141c"); p.rect(19, 57, 4, 2, INK); p.rect(27, 57, 4, 2, INK); p.dot(21, 57, "#ffffff"); p.dot(28, 57, "#ffffff"); p.line([(22, 66), (28, 65)], "#1f6a34"); p.line([(25, 60), (24, 63)], "#3a9a44")
    p.glow(76, 44, 26, "#ffb0e0", .6); p.oval(76, 44, 21, 21, None, "#ffe0f4"); p.d.arc((58, 26, 94, 62), 200, 260, fill="#ffffff", width=2); p.oval(76, 42, 6, 7, "#ffd8c0"); p.oval(76, 36, 8, 4, "#fff0a0"); p.oval(69, 43, 3, 7, "#fff0a0"); p.oval(83, 43, 3, 7, "#fff0a0"); p.line([(70, 32), (73, 26), (76, 31), (79, 26), (82, 32)], "#ffd23f", 2); p.dot(74, 42, INK); p.dot(78, 42, INK); p.line([(74, 46), (78, 46)], "#ff5a8a"); p.poly([(71, 49), (81, 49), (88, 63), (64, 63)], "#ff8ad0"); p.line([(82, 52), (90, 46), (92, 36)], "#ffd8c0", 2); sparkle(p, 92, 33, 4, "#fff6c0")
    # broom across, shoes, spell book
    p.line([(4, 118), (58, 88)], "#8a5a30", 2); p.poly([(12, 111), (15, 117), (0, 130), (0, 114)], "#d8a84a"); p.line([(12, 113), (0, 124)], "#8a5a30"); p.line([(12, 111), (15, 117)], "#8a3a2a", 2)
    p.poly([(76, 128), (96, 124), (98, 142), (78, 147)], "#6a3a2a"); p.poly([(78, 129), (95, 126), (96, 139), (79, 143)], "#8a4a34"); p.oval(87, 134, 4, 4, None, "#ffcf4a"); p.dot(87, 134, "#5cf07a"); p.glow(87, 134, 10, "#5cf07a", .4)
    p.poly([(8, 140), (14, 139), (22, 145), (28, 147), (27, 149), (18, 149), (11, 146), (9, 149), (7, 149)], "#e8203e"); sparkle(p, 14, 142, 2); sparkle(p, 23, 146, 1)
    p.oval(88, 76, 5, 2, "#4a3a5e"); p.oval(88, 73, 3, 3, "#4a3a5e"); p.poly([(86, 75), (76, 68), (80, 78)], "#6a5a8a"); p.poly([(90, 75), (100, 68), (97, 78)], "#6a5a8a")
    return p


PACK = [("frozen", frozen), ("suck-me-shakespeer", school_comedy), ("the-grand-budapest-hotel", budapest), ("interstellar", interstellar), ("the-martian", martian), ("inside-out", inside_out),
        ("minions", minions), ("la-la-land", la_la_land), ("zootopia", zootopia), ("moana", moana), ("coco", coco), ("bohemian-rhapsody", bohemian),
        ("the-perfect-secret", perfect_secret), ("soul", soul), ("dune", dune), ("barbie", barbie), ("luca", luca), ("encanto", encanto), ("school-of-magical-animals", magic_animals), ("wicked", wicked)]
