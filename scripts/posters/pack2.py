"""The 1980s and the early 1990s."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def red_buggy():  # Zwei wie Pech und Schwefel
    p = Poster(41)
    p.sky(["#5ab8ec", "#a8dcf4", "#ffeec0"], 0, 80); cloud(p, 20, 16, 11); cloud(p, 74, 26, 13)
    # fun fair
    for x, c in ((4, "#ff5a4a"), (70, "#3a8ae0")):
        p.rect(x, 62, 26, 26, "#fff2dc")
        for i in range(0, 26, 6):
            p.poly([(x + i, 62), (x + i + 3, 62), (x + 13, 46)], c)
            p.rect(x + i, 62, 3, 26, c)
    p.line([(17, 46), (17, 40)], "#6a4a3a"); p.poly([(17, 40), (24, 42), (17, 44)], "#ffe14a"); p.line([(83, 46), (83, 40)], "#6a4a3a"); p.poly([(83, 40), (90, 42), (83, 44)], "#ffe14a")
    p.sky(["#e0b46a", "#c08a48", "#8a5a34"], 86, H)
    for x, y in ((8, 96), (90, 94), (4, 108), (96, 106)):
        p.oval(x, y, 7, 4, "#e8cc94")
    # red buggy with a yellow top, two men in it
    p.poly([(26, 56), (74, 56), (78, 61), (22, 61)], "#ffd23f"); p.rect(22, 60, 56, 2, "#c8901e")
    for x in (27, 71):
        p.rect(x, 61, 2, 20, "#c4ccd8")
    p.oval(39, 70, 6, 7, "#e8b890"); p.poly([(33, 68), (34, 62), (45, 62), (46, 68)], "#ffd86a"); p.rect(31, 77, 16, 10, "#4a7ab8")
    p.oval(61, 70, 8, 8, "#d8a078"); p.poly([(53, 66), (56, 61), (67, 61), (69, 66)], "#3a2420"); p.poly([(53, 73), (69, 73), (67, 80), (55, 80)], "#3a2420"); p.rect(58, 75, 6, 1, "#f0b8a0"); p.rect(51, 79, 20, 9, "#a8482e")
    for x in (37, 41, 58, 64):
        p.dot(x, 70, INK)
    p.poly([(20, 84), (80, 84), (86, 98), (78, 108), (22, 108), (14, 98)], "#e02a2e"); p.poly([(20, 84), (80, 84), (82, 88), (18, 88)], "#ff6a5a"); p.poly([(34, 92), (66, 92), (62, 104), (38, 104)], "#a8161e")
    for x in (25, 75):
        p.oval(x, 95, 6, 6, "#c4ccd8"); p.oval(x, 95, 4, 4, "#fff6c0")
    for x in (14, 86):
        p.rect(x - 8, 98, 16, 22, "#1c1a22")
        for y in range(99, 119, 4):
            p.rect(x - 8, y, 16, 1, "#4a4a56")
    p.rect(26, 107, 48, 4, "#8a92a4")
    # pan of beans with a spoon
    p.oval(44, 134, 28, 9, "#1c1a22"); p.oval(44, 132, 26, 7, "#8a3a1a"); p.poly([(70, 131), (98, 124), (98, 128), (71, 137)], "#1c1a22")
    for i in range(26):
        a = p.r.random() * 6.3; r = p.r.random()
        p.oval(44 + 22 * r * cos(a), 132 + 5 * r * sin(a), 2, 1, ["#e8a05a", "#c8703a", "#f4c480"][i % 3])
    p.line([(34, 132), (18, 114)], "#c89a5a", 3); p.oval(35, 131, 5, 3, "#c89a5a")
    return p


def alien():
    p = Poster(42)
    p.sky(["#05080a", "#0a1a18", "#12322a"], 0, H)
    # ribbed corridor
    for i in range(7):
        r = 66 - i * 8
        p.d.arc((50 - r, 50 - r, 50 + r, 50 + r + 30), 180, 360, fill=["#2a4a44", "#1a322e"][i % 2], width=4)
        p.line([(50 - r, 65), (50 - r, 104 - i * 2)], "#1a322e", 4); p.line([(50 + r, 65), (50 + r, 104 - i * 2)], "#1a322e", 4)
    p.glow(50, 60, 26, "#5cf08a", .7)
    person(p, 50, 88, 26, "#e8ecf4", w=4); p.oval(50, 64, 4, 4, "#ffffff"); p.oval(50, 64, 3, 2, "#ffb84a")
    p.sky(["#16302a", "#0a1614"], 90, H); p.glow(50, 112, 48, "#3fae6a", .5, .5)
    # field of leathery eggs
    for x, y, k in ((14, 104, .5), (32, 100, .4), (70, 100, .4), (88, 105, .5), (18, 128, .8), (84, 130, .8)):
        p.oval(x, y, 11 * k, 15 * k, "#3a4a32"); p.oval(x - 3 * k, y - 3 * k, 6 * k, 9 * k, "#5a6a44"); p.line([(x - 4 * k, y - 13 * k), (x, y - 9 * k), (x + 4 * k, y - 13 * k)], "#8aa060")
    p.oval(50, 126, 18, 23, "#2c3a28"); p.oval(46, 124, 12, 18, "#4e5e3c")
    for a in (-12, -5, 4, 11):
        p.line([(50 + a, 146), (50 + a * 1.3, 128), (50 + a * .7, 112)], "#74885a")
    p.poly([(38, 108), (32, 96), (44, 103), (50, 98), (56, 103), (68, 96), (62, 108), (50, 114)], "#6a7a4a"); p.poly([(41, 107), (50, 101), (59, 107), (50, 112)], "#d8ff9a"); p.glow(50, 100, 14, "#d8ff9a", .8)
    # orange ship cat
    feline(p, 82, 90, .9, "#e08a3a"); p.line([(78, 82), (86, 82)], "#a8561e"); p.dot(80, 75, "#ffe98a"); p.dot(83, 75, "#ffe98a")
    for x in (6, 24, 74, 92):
        p.line([(x, 0), (x + 2, 8 + p.r.randrange(16))], "#4a6a5a")
    return p


def et():
    p = Poster(43)
    p.sky(["#0a1238", "#1c2c6a", "#3a4a9a"], 0, 100); p.stars(50, 70)
    # ship with coloured lamps over the clearing
    p.shade([(38, 42), (62, 42), (84, 108), (16, 108)], "#fff2a0", 6); p.glow(50, 34, 34, "#b77bff", .6)
    p.oval(50, 32, 24, 13, "#8a92a8"); p.oval(50, 28, 17, 9, "#c4ccd8"); p.oval(50, 34, 24, 4, "#4a5068")
    for i, x in enumerate(range(30, 74, 8)):
        p.oval(x, 34, 2, 2, ["#ff3b4f", "#ffe14a", "#3fdc7a", "#3fa8ff", "#ff7fd0", "#ffa12e"][i % 6])
    p.rect(44, 42, 12, 3, "#fff6d0")
    for x, h in ((4, 74), (16, 58), (88, 66), (99, 78), (76, 48), (27, 44)):
        pine(p, x, 108, h, "#0c1a34")
    p.sky(["#14284a", "#0a1430"], 106, H); p.oval(50, 114, 40, 6, "#3a5a6a")
    # bike with a covered basket
    c = "#ff5a4a"
    for x in (34, 66):
        p.oval(x, 112, 10, 10, None, "#0a0a14", 2); p.oval(x, 112, 8, 8, None, "#c4ccd8")
        p.line([(x - 7, 112), (x + 7, 112)], "#8a92a8"); p.line([(x, 105), (x, 119)], "#8a92a8")
    p.line([(66, 112), (56, 98), (40, 98), (34, 112)], c, 2); p.line([(56, 98), (50, 112), (66, 112)], c, 2); p.line([(50, 112), (40, 98)], c, 2); p.line([(40, 98), (38, 90), (44, 88)], "#c4ccd8", 2); p.rect(52, 93, 9, 3, "#1c1a22"); p.oval(50, 112, 2, 2, "#ffe14a")
    p.rect(22, 88, 15, 11, "#c89a5a"); p.line([(22, 92), (36, 92)], "#8a6434"); p.line([(22, 95), (36, 95)], "#8a6434"); p.poly([(20, 90), (24, 78), (30, 74), (36, 80), (38, 90)], "#ffffff"); p.shade([(30, 74), (36, 80), (38, 90), (30, 90)], "#a8b8d8", 7)
    p.line([(34, 82), (42, 72), (44, 66)], "#a87a50", 2); p.oval(44, 64, 2, 2, "#ff8a4a"); p.glow(44, 63, 9, "#ffd8a0", .9)
    # trail of sweets and a flower pot
    for i in range(15):
        p.oval(10 + i * 5 + (i % 3) * 2, 146 - i * 1.3 - (i % 2) * 3, 1.6, 1.6, ["#ff8a2e", "#ffe14a", "#8a4a2a"][i % 3])
    p.poly([(82, 126), (96, 126), (94, 142), (84, 142)], "#c86a3a"); p.rect(81, 124, 16, 4, "#e08a50"); p.line([(89, 124), (89, 110)], "#3fae54", 2); p.line([(89, 118), (84, 114)], "#3fae54", 2)
    for a in range(0, 360, 60):
        p.oval(89 + 4 * cos(a * pi / 180), 107 + 4 * sin(a * pi / 180), 2, 2, "#ff7fd0")
    p.oval(89, 107, 2, 2, "#ffe14a")
    return p


def ghostbusters():
    p = Poster(44)
    p.sky(["#1a0a3a", "#4a1a6a", "#a83a8a", "#ff7a5a"], 0, 96)
    p.glow(66, 14, 34, "#b77bff", .7)
    skyline(p, 98, "#1c1236", "#ffc84a", 14, 38)
    # tall house with a temple, storm on top
    p.rect(54, 34, 24, 66, "#2c1e4e"); p.rect(58, 26, 16, 8, "#3a2a62"); p.rect(62, 20, 8, 6, "#4a3a78")
    for y in range(38, 96, 6):
        for x in (57, 62, 67, 72):
            p.rect(x, y, 2, 3, "#ffc84a" if (x + y) % 5 else "#1c1236")
    p.line([(66, 20), (62, 12), (68, 8), (64, 0)], "#d8b8ff", 2); p.line([(66, 20), (74, 13), (72, 6), (80, 0)], "#d8b8ff")
    p.sky(["#2a1c44", "#140c26"], 98, H); p.line([(0, 98), (W, 98)], "#6a4a8a")
    # green ghost munching hot dogs
    p.glow(28, 52, 30, "#5cf07a", .5)
    p.oval(28, 50, 17, 15, "#5cc84a"); p.poly([(12, 52), (44, 52), (40, 70), (34, 64), (28, 74), (22, 64), (16, 70)], "#5cc84a"); p.oval(23, 45, 9, 7, "#9af07a")
    p.oval(22, 44, 3, 4, "#ffffff"); p.oval(34, 44, 3, 4, "#ffffff"); p.oval(23, 45, 1, 2, INK); p.oval(33, 45, 1, 2, INK); p.oval(28, 56, 9, 5, "#5a1a2a")
    for x in range(20, 37, 4):
        p.rect(x, 52, 3, 2, "#fff6e0")
    p.poly([(14, 56), (5, 62), (8, 66), (17, 60)], "#5cc84a"); p.poly([(42, 56), (50, 60), (48, 65), (40, 60)], "#5cc84a"); p.poly([(2, 60), (10, 58), (12, 62), (4, 65)], "#e8b06a"); p.line([(2, 62), (12, 59)], "#c84a3a", 2)
    # beams catch it and pull it into the trap
    for x, s in ((4, 1), (96, -1)):
        a = [(x, 140), (x + s * 14, 122), (x + s * 8, 112), (x + s * 26 - (18 if s < 0 else 0), 92), (30, 72)]
        p.line(a, "#ff8a2e", 4); p.line(a, "#fff2a0", 2); p.line([(q[0] + 3, q[1] - 2) for q in a], "#3fa8ff")
    p.shade([(38, 128), (62, 128), (48, 78), (22, 74)], "#fff6d0", 8)
    p.poly([(28, 128), (72, 128), (78, 142), (22, 142)], "#2a2a34"); p.poly([(34, 128), (66, 128), (69, 135), (31, 135)], "#fff6d0")
    for i in range(6):
        p.poly([(24 + i * 9, 138), (28 + i * 9, 138), (31 + i * 9, 142), (27 + i * 9, 142)], "#ffd23f")
    p.rect(70, 131, 3, 2, "#ff3b4f"); p.line([(78, 140), (90, 143), (100, 138)], "#6a6a78", 2)
    return p


def indiana():
    p = Poster(45)
    p.sky(["#2a1a14", "#5a3a20", "#8a5a2a"], 0, H); p.glow(50, 40, 50, "#ffb84a", .5)
    for y in range(0, 110, 12):
        for x in range(-8 + (y // 12 % 2) * 9, 104, 18):
            p.d.rectangle((x, y, x + 17, y + 11), outline="#3a2416")
    for x, s in ((0, 1), (100, -1)):
        p.poly([(x, 0), (x + s * 18, 0), (x + s * 13, 112), (x, 118)], "#4a3220"); p.line([(x + s * 18, 0), (x + s * 13, 112)], "#a87a44")
        for y in (22, 52, 82):
            p.oval(x + s * 8, y, 5, 6, "#2a1a10"); p.dot(x + s * 6, y - 1, "#ffb84a"); p.dot(x + s * 10, y - 1, "#ffb84a"); p.rect(round(x + s * 8) - 2, y + 3, 5, 1, "#ffb84a")
    # rolling boulder
    p.oval(50, 40, 34, 34, "#6a6058"); p.oval(46, 35, 27, 26, "#8a7e72"); p.oval(40, 28, 13, 11, "#a89c8c"); p.shade([(84, 40), (66, 70), (40, 74), (60, 60), (74, 30)], "#3a332e", 9)
    for a in ([(30, 40), (38, 46), (36, 54)], [(56, 20), (62, 28), (72, 28)], [(52, 52), (60, 48), (66, 56)]):
        p.line(a, "#4a423c")
    p.poly([(26, 84), (74, 84), (100, 150), (0, 150)], "#e0b06a"); p.shade([(26, 84), (74, 84), (100, 150), (0, 150)], "#b8864a", 6)
    for x, y in ((14, 86), (84, 88), (24, 78), (78, 78), (10, 98), (90, 100)):
        p.oval(x, y, 6, 4, "#d8b484")
    # running adventurer with whip
    ink = "#2a160c"
    person(p, 50, 118, 34, ink, la=(-.36, -.62), ra=(.34, -.75), ll=(-.26, -.08), rl=(.22, 0), head="#d89a6a"); p.poly([(44, 91), (56, 91), (58, 105), (42, 105)], "#7a4a24"); p.oval(50, 85, 9, 1.6, "#4a2a14"); p.poly([(45, 85), (46, 79), (54, 79), (55, 85)], "#4a2a14"); p.rect(45, 83, 10, 1, INK)
    p.line([(62, 88), (72, 80), (84, 84), (88, 96), (80, 104), (74, 100)], "#c88a4a"); p.poly([(36, 96), (42, 96), (42, 104), (35, 104)], "#a8783a")
    # golden idol on a stone
    p.poly([(38, 150), (41, 138), (59, 138), (62, 150)], "#7a7068"); p.rect(40, 137, 20, 2, "#b8ac9c"); p.glow(50, 128, 17, "#fff2a0", .8)
    p.rect(43, 127, 14, 11, "#e8a01e"); p.oval(50, 122, 7, 6, "#ffcf4a"); p.rect(45, 129, 10, 2, "#fff0a0"); p.rect(46, 121, 2, 2, INK); p.rect(52, 121, 2, 2, INK); p.rect(48, 125, 4, 1, "#8a4a10"); p.rect(49, 132, 2, 6, "#9a5c10"); p.rect(44, 115, 12, 2, "#e8a01e")
    return p


def dirty_dancing():
    p = Poster(46)
    p.sky(["#ff8a6a", "#ffb87a", "#ffe0a0"], 0, 74)
    p.oval(50, 56, 17, 17, "#fff6d0")
    p.poly([(0, 74), (0, 56), (18, 46), (34, 60), (50, 66), (68, 58), (84, 44), (100, 54), (100, 74)], "#8a5a7a"); p.poly([(0, 76), (0, 66), (24, 62), (50, 72), (78, 62), (100, 66), (100, 76)], "#5a3a5e")
    p.sky(["#f0906a", "#a85a7a", "#5a3a6e", "#33265a"], 74, 122); p.shade([(38, 74), (62, 74), (70, 122), (30, 122)], "#fff0b0", 7); ripples(p, 78, 120, "#ffd0a0", 26)
    # lift in the lake
    ink = "#241436"
    p.poly([(41, 82), (57, 82), (55, 106), (43, 106)], ink); p.oval(49, 75, 5, 6, ink); p.line([(43, 84), (40, 66), (42, 50)], ink, 4); p.line([(56, 84), (59, 66), (57, 50)], ink, 4)
    p.poly([(18, 36), (40, 42), (60, 42), (62, 50), (40, 50), (30, 44)], ink); p.oval(14, 34, 5, 5, ink); p.poly([(12, 30), (20, 30), (22, 42), (15, 40)], "#4a2a3e"); p.line([(26, 38), (12, 26), (2, 20)], ink, 3); p.line([(30, 40), (24, 26), (18, 16)], ink, 3)
    p.line([(60, 46), (76, 42), (92, 36)], ink, 4); p.line([(60, 48), (78, 47), (95, 43)], ink, 4); p.poly([(44, 42), (64, 40), (72, 54), (56, 52)], "#ff7fa0")
    p.oval(49, 106, 18, 3, None, "#ffe0b0"); p.oval(49, 107, 27, 5, None, "#c87a8a")
    # jetty with watermelon and record
    p.sky(["#8a5a48", "#5a3638"], 124, H)
    for y in (124, 133, 142):
        p.rect(0, y, W, 1, "#b87e5c"); p.rect(0, y + 8, W, 1, "#3a2028")
    p.oval(24, 132, 17, 12, "#2a7a3a")
    for x in (12, 18, 24, 30, 36):
        p.line([(x, 124 + abs(x - 24) // 3), (x + (24 - x) // 6, 132), (x, 141 - abs(x - 24) // 3)], "#5cc85a", 2)
    p.d.chord((40, 124, 64, 148), 0, 180, fill="#2a7a3a"); p.d.chord((42, 124, 62, 146), 0, 180, fill="#f4ffe0"); p.d.chord((43, 125, 61, 144), 0, 180, fill="#ff4a5a")
    for x, y in ((48, 137), (52, 140), (56, 137)):
        p.rect(x, y, 1, 2, INK)
    p.oval(82, 136, 13, 9, "#17141f"); p.oval(82, 136, 9, 6, None, "#4a4458"); p.oval(82, 136, 4, 3, "#ffd23f"); p.dot(82, 136, INK)
    return p


def neverending():
    p = Poster(47)
    p.sky(["#141050", "#4a2a9a", "#b85ac0", "#ffb0b0"], 0, 112); p.stars(50, 60)
    # ivory tower
    for i, (w, y) in enumerate([(34, 104), (24, 92), (16, 78), (10, 62), (5, 46)]):
        p.poly([(76 - w / 2, y + 10), (76 - w * .3, y - 8), (76 + w * .3, y - 8), (76 + w / 2, y + 10)], ["#d8c4e8", "#fff2e8"][i % 2])
    p.poly([(73, 40), (76, 22), (79, 40)], "#ffffff"); p.glow(76, 26, 11, "#fff6d0", .9)
    for x, y, r in ((62, 108, 10), (80, 112, 13), (96, 106, 10), (10, 100, 14), (30, 110, 15)):
        cloud(p, x, y, r, "#ffd8e0", "#d89ac8")
    # long white luck dragon with a rider
    body = [(98, 66), (84, 74), (70, 66), (56, 58), (44, 66), (34, 62), (26, 50)]
    p.line([(x, y + 3) for x, y in body], "#b0a8d8", 13); p.line(body, "#ffffff", 12)
    for x, y in body[:-1]:
        p.oval(x, y, 7, 6, "#ffffff")
        for q in (-4, 0, 4):
            p.line([(x + q, y + 4), (x + q + 2, y + 8)], "#dcd8f4")
    p.oval(20, 48, 11, 8, "#ffffff"); p.oval(11, 51, 7, 5, "#ffffff"); p.oval(6, 49, 2, 2, "#ff9ab8"); p.oval(18, 45, 2, 2, "#ff5a6e"); p.dot(18, 45, INK); p.line([(6, 54), (14, 55)], "#8a80b0"); p.poly([(26, 44), (38, 46), (34, 54), (27, 53)], "#f4e0f0"); p.oval(29, 41, 5, 4, "#ffffff")
    p.line([(42, 70), (36, 80), (30, 80)], "#ffffff", 4); p.line([(74, 72), (80, 82), (86, 80)], "#ffffff", 4)
    person(p, 47, 62, 24, "#6a3a5a", la=(-.3, -.5), ra=(-.24, -.45), ll=(-.1, 0), rl=(.14, 0), head="#3a2030")
    # open book with a round amulet
    p.poly([(8, 128), (28, 122), (50, 128), (72, 122), (92, 128), (92, 148), (72, 142), (50, 148), (28, 142), (8, 148)], "#8a3a2e"); p.poly([(11, 126), (28, 120), (50, 126), (50, 143), (28, 138), (11, 143)], "#fff6dc"); p.poly([(50, 126), (72, 120), (89, 126), (89, 143), (72, 138), (50, 143)], "#f0e0bc"); p.line([(50, 126), (50, 143)], "#b89a70")
    for y in (127, 130, 133):
        p.line([(16, y + 1), (28, y - 3), (44, y)], "#5a9a6a"); p.line([(56, y), (72, y - 3), (84, y + 1)], "#c8605a")
    p.glow(50, 116, 22, "#ffe98a", .7); p.oval(50, 114, 9, 11, None, "#ffcf4a", 3); p.oval(50, 114, 6, 8, None, "#9ad8c0", 2); p.oval(50, 103, 2, 2, "#ffcf4a")
    return p


def karate_kid():
    p = Poster(48)
    p.sky(["#3a2a6a", "#c84a6a", "#ff8a4a", "#ffd86a"], 0, 86)
    p.oval(50, 62, 30, 30, "#ff3b3b"); p.oval(50, 62, 27, 27, "#ff5a3e")
    p.sky(["#ff9a5a", "#a8506a", "#4a2a5a"], 84, 116); ripples(p, 86, 114, "#ffd8a0", 26); p.shade([(34, 84), (66, 84), (72, 116), (28, 116)], "#ffe0a0", 5)
    ink = "#170e24"
    # crane stance on a post
    p.rect(46, 92, 9, 40, "#3a2438"); p.rect(45, 90, 11, 3, "#6a4458")
    p.line([(51, 90), (52, 78), (50, 66)], ink, 5); p.line([(50, 66), (38, 62), (36, 74)], ink, 5); p.line([(36, 74), (33, 76)], ink, 3)
    p.poly([(44, 46), (57, 46), (55, 68), (46, 68)], ink); p.oval(51, 38, 5, 6, ink); p.rect(46, 35, 10, 2, "#ffffff"); p.line([(56, 36), (62, 38), (64, 42)], "#ffffff")
    p.line([(46, 48), (30, 38), (24, 26)], ink, 4); p.line([(24, 26), (28, 30)], ink, 3); p.line([(56, 48), (72, 38), (78, 26)], ink, 4); p.line([(78, 26), (74, 30)], ink, 3); p.rect(45, 60, 12, 2, "#8a4a5a")
    p.poly([(0, 116), (40, 112), (100, 118), (100, 150), (0, 150)], "#c8864e"); p.shade([(0, 124), (100, 126), (100, 150), (0, 150)], "#8a543a", 7); p.line([(0, 116), (40, 112), (100, 118)], "#ffe8c0")
    # bonsai, sponge, chopsticks with a fly
    p.rect(8, 138, 24, 6, "#3a6a9a"); p.rect(10, 144, 3, 3, "#28507a"); p.rect(27, 144, 3, 3, "#28507a"); p.line([(20, 138), (17, 130), (24, 124), (19, 118)], "#5a3a28", 3)
    for x, y, r in ((12, 124, 7), (26, 120, 8), (18, 112, 8)):
        p.oval(x, y, r, r * .5, "#2f7a3c"); p.oval(x - 1, y - 1, r * .6, r * .3, "#5cae52")
    p.line([(66, 146), (90, 124)], "#e8b06a", 2); p.line([(74, 148), (91, 126)], "#c8863e", 2); p.oval(92, 122, 2, 2, INK); p.line([(92, 121), (96, 117)], "#e8f0ff"); p.line([(92, 121), (89, 117)], "#e8f0ff")
    p.oval(54, 141, 8, 5, "#ffe14a"); p.oval(52, 139, 1, 1, "#d8a01e"); p.oval(57, 142, 1, 1, "#d8a01e")
    return p


def goonies():
    p = Poster(49)
    p.rect(0, 0, W, H, "#0a0e1e"); p.sky(["#1a2a4a", "#2f5a7a", "#4a8a9a"], 0, 100); p.shade([(40, 0), (64, 0), (84, 90), (20, 90)], "#c8f0e0", 5)
    # pirate ship
    for x, h in ((36, 50), (54, 62), (70, 46)):
        p.line([(x, 90), (x, 90 - h)], "#4a3028", 2)
        for k in range(2):
            y = 90 - h + 6 + k * h * .36
            p.poly([(x - 8, y), (x + 8, y), (x + 10, y + h * .3), (x - 6, y + h * .3)], "#d8c8a8"); p.line([(x - 8, y), (x + 8, y)], "#6a4a38"); p.line([(x - 4, y + 5), (x + 1, y + 9)], "#8a7a68")
    p.rect(54, 26, 9, 6, "#17141f"); p.oval(58, 28, 1, 1, "#ffffff")
    p.poly([(16, 80), (26, 84), (78, 84), (84, 72), (92, 72), (86, 96), (80, 102), (32, 102), (22, 94)], "#6a4430"); p.line([(24, 88), (86, 86)], "#e8b03a"); p.rect(81, 76, 4, 4, "#ffd86a"); p.line([(16, 80), (4, 72)], "#6a4430", 2)
    for x in (36, 48, 60, 72):
        p.rect(x, 92, 4, 3, INK)
    p.sky(["#2f7a8a", "#174a66", "#0c2a44"], 100, 128); ripples(p, 102, 126, "#8adce0", 18)
    # cave
    edge = "#0a0e1e"
    p.poly([(0, 0), (30, 0), (18, 14), (22, 26), (8, 40), (12, 66), (4, 84), (8, 110), (0, 130)], edge); p.poly([(100, 0), (74, 0), (84, 12), (80, 24), (92, 38), (88, 60), (97, 82), (93, 112), (100, 130)], edge)
    for x, h in ((26, 16), (36, 9), (66, 10), (76, 18)):
        p.poly([(x - 4, 0), (x + 4, 0), (x, h)], edge)
    p.poly([(0, 126), (24, 120), (50, 124), (78, 119), (100, 126), (100, 150), (0, 150)], "#1c1826")
    # five kids with a torch
    for i, (x, h) in enumerate([(12, 20), (21, 23), (31, 18), (41, 24), (50, 17)]):
        person(p, x, 128, h, "#0c0a16", w=3); p.dot(x, 128 - h, "#6a8a9a")
    p.shade([(54, 114), (100, 90), (100, 122)], "#fff2a0", 6)
    # map with a doubloon
    p.poly([(56, 128), (90, 124), (94, 144), (60, 148)], "#e8cc8a"); p.line([(62, 133), (70, 138), (76, 131), (84, 137)], "#a8562e"); p.line([(83, 134), (88, 139)], "#ff3b4f", 2); p.line([(88, 134), (83, 139)], "#ff3b4f", 2); p.oval(16, 139, 8, 8, "#c8861e"); p.oval(15, 138, 7, 7, "#ffcf4a"); p.oval(13, 136, 1.4, 1.4, "#8a5a10"); p.oval(18, 136, 1.4, 1.4, "#8a5a10"); p.rect(12, 141, 8, 1, "#8a5a10")
    return p


def blues_brothers():
    p = Poster(50)
    p.sky(["#120a2a", "#3a1a5a", "#8a2a6a"], 0, 90); skyline(p, 92, "#1c1230", "#ffc84a", 14, 44)
    p.sky(["#2a2038", "#120c1c"], 90, H); p.poly([(44, 90), (56, 90), (100, 150), (0, 150)], "#3a3048")
    for y in range(94, 150, 9):
        p.rect(round(50 - (y - 88) * .03) - 1, y, 2 + (y - 90) // 20, 5, "#ffe14a")
    # many police cars behind them
    for x, y, k in ((20, 90, 1), (80, 90, 1), (36, 86, .8), (64, 86, .8), (8, 100, 1.3), (92, 100, 1.3)):
        p.rect(round(x - 8 * k), round(y - 5 * k), round(16 * k), round(7 * k), "#e8ecf4"); p.rect(round(x - 5 * k), round(y - 9 * k), round(10 * k), round(4 * k), "#2a3a5a"); p.rect(round(x - 4 * k), round(y - 11 * k), round(4 * k), 2, "#ff3b4f"); p.rect(round(x), round(y - 11 * k), round(4 * k), 2, "#3a8aff"); p.dot(round(x - 6 * k), round(y - 2), "#fff2a0"); p.dot(round(x + 6 * k), round(y - 2), "#fff2a0"); p.glow(x - 2, y - 11 * k, 7, "#ff3b4f", .5); p.glow(x + 2, y - 11 * k, 7, "#3a8aff", .5)
    # two men in black, tall and small, dancing
    for x, y, h, w, s in ((32, 146, 92, 1, 1), (68, 146, 80, 1.35, -1)):
        t = y - h
        p.line([(x - 5 * w, y - h * .42), (x - 11 * w, y - h * .2), (x - 8 * w, y)], INK, 9); p.line([(x + 5 * w, y - h * .42), (x + 10 * w, y - h * .2), (x + 13 * w, y)], INK, 9)
        p.poly([(x - 12 * w, t + 24), (x + 12 * w, t + 24), (x + 10 * w, y - h * .36), (x - 10 * w, y - h * .36)], "#17131f"); p.line([(x - 12 * w, t + 24), (x - 10 * w, y - h * .36)], "#6a5a8a"); p.line([(x + 12 * w, t + 24), (x + 10 * w, y - h * .36)], "#6a5a8a")
        p.poly([(x - 4, t + 23), (x + 4, t + 23), (x, t + 38)], "#ffffff"); p.line([(x, t + 25), (x, t + 38)], INK, 2)
        p.line([(x + s * 11 * w, t + 28), (x + s * 19 * w, t + 38), (x + s * 14 * w, t + 50)], "#17131f", 7); p.line([(x - s * 11 * w, t + 28), (x - s * 20 * w, t + 20), (x - s * 18 * w, t + 8)], "#17131f", 7); p.oval(x - s * 18 * w, t + 5, 3, 3, "#e8b890")
        p.oval(x, t + 14, 6 * w, 8, "#e8b890"); p.oval(x, t + 7, 12 * w, 2, INK); p.rect(round(x - 7 * w), t, round(14 * w), 7, INK); p.rect(round(x - 7 * w), t + 5, round(14 * w), 1, "#6a5a8a")
        glasses(p, x, t + 13, 3, INK, "#5a6a9a"); p.rect(round(x) - 2, t + 19, 5, 1, "#a8604a")
    return p


def gremlins():
    p = Poster(51)
    p.sky(["#0e1a3a", "#1c3a5a", "#2a5a6a"], 0, H)
    p.rect(8, 6, 84, 62, "#3a2430"); p.rect(12, 10, 76, 54, "#122048"); p.rect(49, 10, 2, 54, "#3a2430"); p.rect(12, 36, 76, 2, "#3a2430"); p.r.seed(3)
    for _ in range(50):
        p.dot(12 + p.r.randrange(76), 10 + p.r.randrange(54), "#ffffff")
    p.poly([(14, 63), (30, 57), (50, 62), (72, 56), (87, 63)], "#dce8ff")
    # clock at midnight
    p.oval(30, 24, 11, 11, "#c89a4a"); p.oval(30, 24, 9, 9, "#fff6dc"); p.line([(30, 24), (30, 16)], INK, 2); p.line([(30, 24), (31, 18)], INK)
    for a in range(0, 360, 90):
        p.dot(round(30 + 7 * cos(a * pi / 180)), round(24 + 7 * sin(a * pi / 180)), "#a8604a")
    # scaly shadow with long ears behind the curtain
    p.poly([(68, 63), (70, 46), (54, 34), (72, 38), (76, 32), (82, 38), (88, 36), (88, 63)], "#0a2a1e"); p.oval(73, 43, 2, 2, "#ff3b2e"); p.oval(81, 43, 2, 2, "#ff3b2e"); p.line([(70, 51), (74, 49), (77, 52), (80, 49), (84, 51)], "#c8f08a")
    p.rect(0, 100, W, 50, "#5a2e2e"); p.rect(0, 98, W, 3, "#a85a3e")
    # gift box with a furry one peeping out
    p.poly([(26, 92), (74, 92), (70, 136), (30, 136)], "#c82a3e"); p.poly([(60, 92), (74, 92), (70, 136), (59, 136)], "#8a1a30"); p.rect(46, 92, 7, 44, "#ffd23f")
    p.oval(50, 82, 16, 14, "#a8683a"); p.oval(50, 86, 11, 9, "#fff2dc"); p.poly([(36, 78), (14, 66), (18, 82), (34, 88)], "#a8683a"); p.poly([(64, 78), (86, 66), (82, 82), (66, 88)], "#a8683a"); p.poly([(34, 80), (20, 71), (23, 81), (34, 86)], "#ffb0a0"); p.poly([(66, 80), (80, 71), (77, 81), (66, 86)], "#ffb0a0"); p.poly([(44, 68), (56, 68), (54, 80), (46, 80)], "#fff2dc")
    for x in (43, 57):
        p.oval(x, 82, 4, 4, "#5a2e1a"); p.oval(x, 82, 2, 3, INK); p.dot(x - 1, 80, "#ffffff")
    p.oval(50, 87, 2, 1, "#5a2e2e"); p.rect(24, 92, 52, 6, "#e8405a"); p.rect(24, 92, 52, 1, "#ff9aa8")
    for x in (34, 66):
        p.oval(x, 91, 4, 3, "#fff2dc"); p.dot(x - 2, 92, "#5a2e1a"); p.dot(x + 1, 92, "#5a2e1a")
    # forbidden: a tipped glass of water and a late chicken leg
    p.poly([(6, 122), (18, 118), (22, 128), (9, 132)], "#9ae0f4"); p.poly([(18, 119), (22, 128), (40, 144), (18, 146), (12, 138)], "#5ab8ec"); p.oval(30, 145, 14, 3, "#5ab8ec"); sparkle(p, 28, 140, 2)
    p.oval(82, 134, 9, 7, "#c87a3a"); p.oval(80, 132, 4, 3, "#f0b06a"); p.line([(89, 138), (95, 143)], "#fff2dc", 3); p.oval(96, 143, 2, 2, "#fff2dc")
    return p


def big():
    p = Poster(52)
    p.sky(["#2a1a5a", "#6a3a9a", "#d86aa8"], 0, 88); p.glow(24, 40, 28, "#ffd86a", .5)
    # fortune teller machine
    p.rect(8, 22, 32, 68, "#a8262e"); p.rect(8, 22, 32, 4, "#ffd23f"); p.poly([(8, 22), (24, 10), (40, 22)], "#ffd23f"); p.poly([(13, 21), (24, 13), (35, 21)], "#a8262e"); p.rect(12, 30, 24, 28, "#142a4a"); p.rect(10, 62, 28, 3, "#ffd23f"); p.rect(18, 72, 12, 4, INK); p.rect(20, 74, 8, 6, "#fff6dc"); p.rect(12, 80, 24, 8, "#7a1a24")
    p.poly([(16, 57), (20, 48), (28, 48), (32, 57)], "#3a8a5a"); p.oval(24, 43, 5, 6, "#d8a070"); p.poly([(20, 46), (28, 46), (24, 53)], INK); p.oval(24, 38, 6, 3, "#ffffff"); p.oval(24, 36, 2, 2, "#ff3b4f"); p.dot(22, 43, "#ffe14a"); p.dot(26, 43, "#ffe14a")
    for i in range(8):
        p.dot(10 + i * 4, 28, "#fff6d0"); p.dot(10, 32 + i * 4, "#fff6d0"); p.dot(38, 32 + i * 4, "#fff6d0")
    # big shadow of a small boy
    p.poly([(58, 88), (60, 40), (66, 34), (84, 34), (90, 40), (92, 88)], "#4a2a7a"); p.oval(75, 22, 11, 13, "#4a2a7a")
    person(p, 75, 90, 32, "#3a8ae0", la=(-.2, -.42), ra=(.2, -.42), head="#ffcfa0"); p.rect(71, 58, 8, 3, "#7a4a2a"); p.rect(72, 70, 7, 5, "#ff5a4a")
    # giant floor piano in perspective, with shoes
    p.sky(["#3a2450", "#1c1030"], 88, H)
    n = 9
    for i in range(n):
        a, b = 14 + i * 8, -14 + i * 14.2
        p.poly([(a, 100), (a + 7, 100), (b + 13, 142), (b, 142)], "#ffffff"); p.poly([(b, 142), (b + 13, 142), (b + 13, 147), (b, 147)], "#b8a8d0")
        if i % 7 not in (2, 6) and i < n - 1:
            p.poly([(a + 5, 100), (a + 10, 100), (b + 18, 124), (b + 9, 124)], INK)
    p.poly([(14, 98), (86, 98), (86, 101), (14, 101)], "#ff3b4f"); p.poly([(56, 100), (63, 100), (71, 142), (57, 142)], "#ffe14a")
    for x, y in ((30, 126), (60, 122)):
        p.poly([(x, y), (x + 8, y), (x + 15, y + 7), (x + 15, y + 11), (x - 1, y + 11)], "#5a3424"); p.line([(x - 1, y + 11), (x + 15, y + 11)], INK, 2); p.rect(x, y - 14, 8, 15, "#2a3a6a")
    for x, y, c in ((50, 60, "#ffe14a"), (54, 40, "#3fe0e8"), (48, 26, "#ff7fd0")):
        p.oval(x, y, 2, 1.6, c); p.line([(x + 2, y), (x + 2, y - 8), (x + 5, y - 6)], c)
    return p


def dundee():
    p = Poster(53)
    p.sky(["#ffb05a", "#ffd88a", "#fff2c8"], 0, 82); p.oval(28, 30, 13, 13, "#fff8e0")
    skyline(p, 84, "#a8607a", None, 20, 52, 11); p.rect(48, 14, 9, 70, "#8a4a6a"); p.rect(50, 8, 5, 6, "#8a4a6a"); p.line([(52, 8), (52, 0)], "#8a4a6a")
    for y in range(18, 80, 5):
        p.rect(50, y, 1, 2, "#ffd88a"); p.rect(54, y, 1, 2, "#ffd88a")
    # red rock and gum tree: the other world runs into the street
    p.poly([(60, 84), (66, 68), (80, 62), (94, 66), (100, 74), (100, 84)], "#c84a2a"); p.poly([(66, 68), (80, 62), (94, 66), (90, 70)], "#ff7a4a")
    p.sky(["#c8683a", "#8a3f2a"], 84, 104); p.sky(["#3a8a8a", "#1f5a6a", "#123a4a"], 104, H); ripples(p, 106, 148, "#8adcc8", 22)
    # crocodile with bush hat
    g, d, l = "#4a7a3a", "#2a4f2a", "#8ab85a"
    p.poly([(4, 118), (44, 108), (62, 100), (78, 100), (92, 110), (100, 114), (100, 132), (64, 132), (40, 126), (6, 126)], g); p.poly([(6, 126), (40, 126), (64, 132), (60, 140), (30, 138), (8, 132)], "#c8d88a"); p.poly([(100, 124), (64, 132), (100, 138)], d)
    for x in range(9, 56, 6):
        p.poly([(x, 124), (x + 4, 124), (x + 2, 129)], "#fff6e0"); p.poly([(x + 3, 132), (x + 7, 132), (x + 5, 127)], "#fff6e0")
    p.oval(66, 104, 7, 7, g); p.oval(66, 103, 4, 4, "#ffe14a"); p.rect(66, 100, 1, 7, INK); p.oval(9, 117, 2, 2, d); p.line([(14, 116), (44, 109)], l)
    for x in range(76, 100, 7):
        p.poly([(x, 106 + (x - 76) // 3), (x + 3, 100 + (x - 76) // 3), (x + 6, 108 + (x - 76) // 3)], d)
    p.oval(72, 95, 22, 4, "#5a3420"); p.poly([(60, 94), (62, 82), (70, 85), (78, 81), (84, 94)], "#7a4a2c"); p.rect(60, 90, 24, 3, INK)
    for x in (62, 66, 70, 74, 78):
        p.poly([(x, 91), (x + 3, 91), (x + 1, 95)], "#fff6e0")
    return p


def tron():
    p = Poster(54)
    p.sky(["#02040e", "#06123a", "#0a2a6a"], 0, 70)
    for x, h in ((4, 26), (18, 38), (32, 20), (62, 24), (74, 42), (90, 30)):
        p.d.rectangle((x, 70 - h, x + 10, 70), fill="#040a22", outline="#2a9af0"); p.line([(x, 70 - h * .5), (x + 10, 70 - h * .5)], "#1a5ab0")
    # floating recognizer gate
    p.poly([(34, 12), (66, 12), (70, 20), (62, 20), (62, 34), (56, 34), (56, 20), (44, 20), (44, 34), (38, 34), (38, 20), (30, 20)], "#3a0c14"); p.line([(34, 12), (66, 12), (70, 20), (62, 20), (62, 34), (56, 34), (56, 20), (44, 20), (44, 34), (38, 34), (38, 20), (30, 20), (34, 12)], "#ff5a2e"); p.rect(47, 14, 6, 2, "#ffd23f")
    # grid floor
    p.rect(0, 70, W, 80, "#030818")
    for i in range(-14, 15):
        p.line([(50 + i * 5, 70), (50 + i * 26, 150)], "#1a5ab0")
    y = 70
    for k in range(14):
        p.line([(0, y), (W, y)], "#1a5ab0" if k else "#5ad0ff"); y += 1.5 + k * 1.1
    # two light cycles with walls of light
    for col, li, pts, (x, y, k) in (("#ff7a1e", "#ffd8a0", [(96, 74), (74, 74), (74, 88), (66, 96)], (62, 104, .8)), ("#1ec8ff", "#d8f8ff", [(2, 78), (22, 78), (22, 104), (30, 118)], (36, 134, 1.4))):
        for (a, b), (c, d) in zip(pts, pts[1:]):
            q, r = 5 + (b - 70) * .16, 5 + (d - 70) * .16
            p.poly([(a, b), (c, d), (c, d - r), (a, b - q)], col); p.line([(a, b - q), (c, d - r)], li)
        p.oval(x - 9 * k, y, 6 * k, 7 * k, INK, col, 2); p.oval(x + 9 * k, y, 6 * k, 7 * k, INK, col, 2); p.poly([(x - 14 * k, y - 6 * k), (x - 4 * k, y - 13 * k), (x + 6 * k, y - 13 * k), (x + 15 * k, y - 5 * k), (x + 4 * k, y + 2 * k), (x - 6 * k, y + 2 * k)], "#0c1430"); p.line([(x - 14 * k, y - 6 * k), (x - 4 * k, y - 13 * k), (x + 6 * k, y - 13 * k), (x + 15 * k, y - 5 * k)], li); p.line([(x - 6 * k, y - 3 * k), (x + 6 * k, y - 3 * k)], col, 2); p.oval(x, y - 14 * k, 3 * k, 3 * k, "#1a2a5a", li)
    # flying disc
    p.oval(78, 52, 10, 5, None, "#d8f8ff", 2); p.oval(78, 52, 7, 3, None, "#1ec8ff")
    return p


def mermaid():
    p = Poster(55)
    p.sky(["#ffb8a0", "#ffe0b0"], 0, 30); p.oval(80, 18, 7, 7, "#fff6d8")
    p.poly([(8, 28), (12, 14), (40, 14), (44, 22), (40, 30), (12, 30)], "#7a4a3a"); p.line([(26, 14), (26, 0)], "#7a4a3a", 2); p.poly([(28, 0), (44, 0), (46, 11), (28, 11)], "#fff6e8"); p.poly([(24, 0), (14, 11), (24, 11)], "#fff6e8")
    p.sky(["#4ad8d0", "#1fa0c0", "#155a9a", "#122a62"], 28, H)
    for x in range(W):
        p.dot(x, 28 + round(1.3 * sin(x / 4)), "#ffffff")
    for x in (30, 56, 80):
        p.shade([(x, 30), (x + 8, 30), (x - 4, 112), (x - 20, 112)], "#8af0e0", 3)
    # rock, mermaid from behind reaching for the light
    p.poly([(16, 150), (24, 124), (40, 114), (62, 116), (80, 128), (88, 150)], "#3a3a6a"); p.poly([(24, 124), (40, 114), (62, 116), (50, 122), (34, 126)], "#6a6aa0")
    sk = "#f4c0a0"
    p.line([(56, 80), (68, 66), (74, 50)], sk, 3); p.line([(46, 82), (40, 96), (36, 110)], sk, 3); p.poly([(44, 78), (58, 78), (55, 98), (46, 98)], sk)
    tail = [(50, 98), (48, 110), (58, 120), (74, 122), (84, 114)]
    p.line(tail, "#1f9a6a", 11); p.line([(x - 1, y - 2) for x, y in tail], "#4ad89a", 5); p.oval(50, 99, 7, 5, "#1f9a6a"); p.poly([(82, 116), (90, 98), (98, 98), (92, 110), (99, 116), (92, 122)], "#8af0c0")
    p.oval(51, 66, 7, 8, "#e0302e"); p.poly([(44, 64), (58, 64), (64, 82), (58, 96), (48, 92), (40, 96), (38, 80)], "#e0302e"); p.line([(46, 68), (42, 84), (44, 92)], "#ff7a5a", 2); p.line([(56, 68), (59, 84)], "#a81a2a", 2)
    # her treasures: fork, crab and flounder
    p.line([(12, 146), (20, 122)], "#e8ecf4", 2); p.line([(17, 122), (19, 114)], "#e8ecf4"); p.line([(20, 123), (22, 115)], "#e8ecf4"); p.line([(23, 124), (25, 116)], "#e8ecf4"); p.line([(17, 122), (23, 124)], "#e8ecf4")
    p.oval(72, 141, 7, 5, "#ff4a3a"); p.oval(68, 134, 2, 2, "#ffffff"); p.oval(75, 134, 2, 2, "#ffffff"); p.dot(68, 134, INK); p.dot(75, 134, INK); p.oval(60, 136, 3, 3, "#ff4a3a"); p.oval(84, 136, 3, 3, "#ff4a3a")
    p.oval(20, 74, 9, 8, "#ffe14a"); p.poly([(12, 74), (4, 68), (4, 80)], "#3a8aff"); p.poly([(16, 67), (22, 60), (26, 67)], "#3a8aff"); p.rect(18, 67, 3, 14, "#3a8aff"); p.oval(25, 72, 2, 2, "#ffffff"); p.dot(26, 72, INK)
    for x, y, r in ((30, 60, 2), (34, 52, 1), (84, 74, 2), (88, 64, 1), (66, 44, 1)):
        p.oval(x, y, r, r, None, "#e8ffff")
    return p


def pretty_woman():
    p = Poster(56)
    p.sky(["#3a2a7a", "#a84a9a", "#ff8a8a", "#ffd0a0"], 0, 100)
    for x, h in ((8, 56), (92, 62), (22, 40)):
        palm(p, x, 100, h, "#3a2448", "#3a2448", 3)
    # house with a fire escape, he climbs up with roses
    p.rect(52, 24, 40, 80, "#c87a5a"); p.rect(52, 24, 40, 3, "#f0a880")
    for y in (32, 58, 84):
        p.rect(74, y, 12, 14, "#fff2dc"); p.rect(76, y + 2, 8, 12, "#ffd86a" if y == 32 else "#4a3a6a"); p.rect(50, y + 16, 40, 2, "#2a2038")
        for x in range(50, 90, 4):
            p.line([(x, y + 16), (x, y + 10)], "#2a2038")
        p.line([(50, y + 10), (90, y + 10)], "#2a2038")
    p.line([(56, 104), (56, 48)], "#2a2038"); p.line([(63, 104), (63, 48)], "#2a2038")
    for y in range(50, 104, 4):
        p.line([(56, y), (63, y)], "#2a2038")
    p.oval(80, 38, 3, 3, "#ffcfa8"); p.oval(80, 36, 5, 4, "#a83a1e"); p.line([(76, 37), (75, 44)], "#a83a1e", 2); p.line([(84, 37), (85, 44)], "#a83a1e", 2); p.rect(77, 42, 7, 4, "#ff3b5a")
    person(p, 59, 76, 26, "#2a2a4a", la=(-.05, -1), ra=(.36, -.8), ll=(-.1, 0), rl=(.12, -.12), head="#8a8494")
    for x, y in ((69, 54), (72, 56), (70, 58), (73, 53)):
        p.oval(x, y, 1.6, 1.6, "#ff2a4a")
    # white stretch limousine with sunroof
    p.sky(["#4a3a5e", "#241a36"], 104, H); p.poly([(2, 118), (10, 106), (60, 106), (72, 115), (92, 118), (94, 128), (2, 128)], "#ffffff"); p.rect(2, 123, 92, 1, "#b8b0d0"); p.poly([(12, 116), (16, 109), (58, 109), (66, 116)], "#2a2448")
    for x in (28, 42, 56):
        p.rect(x, 108, 2, 8, "#ffffff")
    for x in (18, 80):
        p.oval(x, 128, 6, 6, INK); p.oval(x, 128, 3, 3, "#c4ccd8")
    p.rect(91, 120, 3, 3, "#ffe14a")
    # long boot and the jewel box
    p.poly([(12, 100), (24, 100), (23, 126), (30, 134), (36, 141), (24, 142), (18, 134), (17, 143), (14, 143)], "#17131f"); p.line([(14, 102), (15, 130)], "#7a6aa0", 1)
    p.poly([(56, 134), (92, 134), (94, 147), (54, 147)], "#1c1a3a"); p.poly([(58, 134), (62, 122), (90, 122), (92, 134)], "#2a2a5a"); p.poly([(60, 137), (90, 137), (91, 145), (58, 145)], "#fff2e8"); p.d.arc((62, 129, 88, 144), 0, 180, fill="#ff2a4a", width=2)
    for x in (66, 72, 78, 84):
        sparkle(p, x, 142, 1)
    return p


def beauty_beast():
    p = Poster(57)
    p.sky(["#141040", "#2a2a7a", "#5a4aa8"], 0, 106); p.stars(40, 60); moon(p, 50, 38, 26, "#e8ecff", "#c0c8f0")
    # castle in the moon
    c = "#1c1640"
    p.rect(30, 62, 40, 34, c)
    for x, y, w in ((28, 46, 8), (64, 48, 8), (44, 30, 11), (37, 52, 6), (57, 50, 6)):
        p.rect(x, y, w, 96 - y, c); p.poly([(x - 2, y), (x + w + 1, y), (x + w / 2, y - w * 1.7)], c); p.rect(x + w // 2, y + 6, 1, 3, "#ffd23f")
    p.poly([(0, 104), (16, 90), (36, 94), (64, 94), (86, 88), (100, 100), (100, 150), (0, 150)], "#120e2c")
    # rose under glass
    p.glow(50, 104, 36, "#ff5a9a", .6)
    p.d.chord((28, 66, 72, 112), 180, 360, fill="#5a5aa8"); p.rect(28, 89, 45, 43, "#4a4a98"); p.glow(50, 98, 24, "#ff9ac8", .8)
    p.line([(50, 130), (49, 116), (51, 100)], "#3fae54", 2); p.poly([(50, 120), (60, 112), (62, 118), (52, 124)], "#3fae54"); p.poly([(49, 114), (40, 106), (38, 112), (48, 118)], "#2f8a44")
    p.oval(51, 92, 9, 8, "#d8183e"); p.oval(47, 90, 5, 6, "#ff3b5a"); p.oval(55, 91, 5, 6, "#a80e30"); p.oval(51, 88, 4, 4, "#ff6a80"); p.line([(49, 88), (52, 87), (53, 90)], "#a80e30"); p.poly([(43, 98), (58, 98), (51, 103)], "#3fae54")
    p.d.arc((28, 66, 72, 112), 180, 360, fill="#e8ecff", width=1); p.line([(28, 89), (28, 131)], "#e8ecff"); p.line([(72, 89), (72, 131)], "#e8ecff"); p.line([(33, 84), (33, 108)], "#ffffff", 2); p.oval(50, 64, 2, 2, "#ffd23f")
    p.oval(50, 133, 27, 5, "#c8861e"); p.oval(50, 131, 25, 4, "#ffcf4a"); p.oval(50, 130, 22, 3, "#8a5a10")
    for x, y in ((40, 129), (59, 130), (64, 120), (35, 124)):
        p.oval(x, y, 2, 1, "#ff3b5a")
    # candlestick and clock friends
    p.rect(11, 126, 5, 18, "#ffcf4a"); p.rect(7, 143, 13, 3, "#c8861e"); p.line([(5, 120), (5, 128), (22, 128), (22, 120)], "#ffcf4a", 2)
    for x, y in ((5, 116), (13, 122), (22, 116)):
        p.rect(x - 1, y, 3, 5, "#fff6e0"); p.oval(x, y - 3, 1.6, 3, "#ffa12e"); p.dot(x, y - 3, "#fff6c0")
    p.poly([(80, 146), (81, 128), (88, 118), (95, 128), (96, 146)], "#8a4a2a"); p.oval(88, 129, 5, 5, "#fff6dc"); p.line([(88, 129), (88, 126)], INK); p.line([(88, 129), (90, 130)], INK); p.rect(86, 137, 4, 7, "#ffcf4a")
    return p


def aladdin():
    p = Poster(58)
    p.sky(["#0c1250", "#2a2a90", "#6a4ac0", "#c87ad0"], 0, 108); p.stars(60, 80); moon(p, 78, 20, 12)
    # palace
    for x, w, y in ((14, 14, 74), (34, 22, 62), (62, 12, 76)):
        p.rect(x, y, w, 40, "#3a2a78"); p.oval(x + w / 2, y - 3, w * .62, w * .55, "#ffcf4a"); p.poly([(x + w * .25, y - w * .4), (x + w * .75, y - w * .4), (x + w / 2, y - w * 1.05)], "#ffcf4a"); p.shade([(x + w * .5, y - w * .7), (x + w * 1.1, y), (x + w * .5, y + 2)], "#c8861e", 9)
        p.rect(x + w // 2 - 1, y + 8, 3, 6, "#ffe98a")
    for x in (8, 58, 80):
        p.rect(x, 64, 4, 44, "#4a3a90"); p.oval(x + 2, 62, 3, 3, "#ffcf4a")
    p.poly([(0, 108), (30, 100), (60, 106), (100, 98), (100, 150), (0, 150)], "#7a4a7a"); p.poly([(0, 122), (40, 112), (100, 118), (100, 150), (0, 150)], "#5a3464")
    # carpet with two riders
    p.poly([(22, 52), (40, 44), (62, 50), (84, 40), (88, 45), (64, 56), (42, 50), (26, 58)], "#a8264e"); p.line([(22, 52), (40, 44), (62, 50), (84, 40)], "#ffcf4a"); p.line([(26, 58), (42, 50), (64, 56), (88, 45)], "#ffcf4a")
    for x, y in ((22, 54), (24, 58), (86, 42), (89, 45)):
        p.line([(x, y), (x - 2 if x < 50 else x + 3, y + 3)], "#ffe98a")
    person(p, 46, 48, 18, "#b77bff", la=(-.2, -.4), ra=(.2, -.6), head="#3a2018"); p.poly([(41, 48), (52, 48), (49, 40), (43, 40)], "#f4ecff")
    person(p, 58, 49, 17, "#3fe0c8", la=(-.3, -.6), ra=(.2, -.4), head="#1a1220"); p.poly([(53, 49), (64, 49), (60, 41), (56, 41)], "#3fe0c8"); p.line([(61, 33), (64, 40)], "#1a1220", 2)
    # lamp with blue smoke that ends in a big hand shape
    smoke = [(84, 122), (92, 112), (86, 102), (72, 104), (70, 94)]
    p.line(smoke, "#2a7ae0", 9); p.line(smoke, "#5ab8ff", 5); p.oval(70, 88, 9, 7, "#5ab8ff"); p.oval(68, 86, 6, 4, "#9ae0ff"); p.oval(80, 84, 4, 4, "#5ab8ff")
    p.poly([(26, 128), (34, 122), (62, 122), (74, 126), (86, 119), (89, 123), (74, 138), (58, 142), (38, 142), (28, 136)], "#e8a01e"); p.poly([(34, 122), (62, 122), (74, 126), (60, 130), (36, 129)], "#ffe98a"); p.oval(20, 131, 8, 6, None, "#e8a01e", 3); p.poly([(40, 122), (56, 122), (48, 113)], "#ffcf4a"); p.oval(48, 112, 2, 2, "#ff3b4f"); p.poly([(40, 142), (56, 142), (62, 148), (34, 148)], "#c8861e"); sparkle(p, 42, 126, 3); sparkle(p, 88, 108, 2)
    return p


def sister_act():
    p = Poster(59)
    p.sky(["#3a1a5a", "#7a2a8a", "#e05a9a"], 0, H); rays(p, 50, 58, "#c84a9a", 14, 130, .5, 6)
    # rose window as a record
    p.oval(50, 34, 28, 28, "#ffcf4a"); p.oval(50, 34, 26, 26, "#17131f")
    for i in range(12):
        a = i * pi / 6
        p.oval(50 + 18 * cos(a), 34 + 18 * sin(a), 4, 4, ["#ff3b4f", "#3fa8ff", "#ffe14a", "#3fdc7a"][i % 4])
    p.oval(50, 34, 9, 9, "#ffcf4a"); p.oval(50, 34, 7, 7, "#ff5fb0"); p.oval(50, 34, 1.5, 1.5, INK)
    # choir of dancing nuns
    def nun(x, y, k, la, ra, shades=False, skin="#f0c4a0"):
        ink = "#17131f"
        p.line([(x, y - 34 * k), (x + la[0] * k, y - la[1] * k)], ink, round(6 * k)); p.line([(x, y - 34 * k), (x + ra[0] * k, y - ra[1] * k)], ink, round(6 * k))
        for q in (la, ra):
            p.oval(x + q[0] * k, y - (q[1] + 2) * k, 2.2 * k, 2.2 * k, skin)
        p.poly([(x - 7 * k, y - 38 * k), (x + 7 * k, y - 38 * k), (x + 13 * k, y), (x - 13 * k, y)], ink); p.oval(x, y - 45 * k, 9 * k, 10 * k, ink); p.oval(x, y - 44 * k, 6 * k, 7 * k, "#ffffff"); p.oval(x, y - 43 * k, 4.6 * k, 5 * k, skin); p.oval(x, y - 34 * k, 7 * k, 4 * k, "#ffffff")
        if shades:
            glasses(p, x, y - 45 * k, 2.6 * k, INK, "#ff9ad0")
        else:
            p.dot(round(x - 2 * k), round(y - 44 * k), INK); p.dot(round(x + 2 * k), round(y - 44 * k), INK)
        p.oval(x, y - 40 * k, 1.6 * k, 1.2 * k, "#a8283e")
    nun(16, 112, .85, (-12, 58), (14, 56)); nun(84, 112, .85, (-14, 56), (12, 58), skin="#c88a64"); nun(34, 118, .9, (-12, 60), (12, 20), skin="#e0a880"); nun(67, 118, .9, (-12, 20), (12, 60))
    nun(50, 144, 1.45, (-17, 48), (6, 34), True, "#8a5436")
    p.line([(57, 98), (54, 87)], "#8a92a4", 3); p.oval(53, 85, 3, 3, "#e8ecf4"); p.dot(52, 84, "#8a92a4")
    p.line([(50, 104), (50, 122)], "#ffcf4a", 2); p.line([(46, 110), (54, 110)], "#ffcf4a", 2)
    for x, y in ((8, 40), (92, 44), (84, 70), (12, 74)):
        p.oval(x, y, 3, 2, "#ffe14a"); p.line([(x + 3, y), (x + 3, y - 11), (x + 7, y - 8)], "#ffe14a")
    p.rect(0, 145, W, 5, "#5a1a4a"); p.rect(0, 144, W, 1, "#ffcf4a")
    return p


def doubtfire():
    p = Poster(60)
    p.sky(["#f4d8a8", "#f0bc8a"], 0, 100)
    for x in range(4, 100, 12):
        for y in range(6, 98, 14):
            p.oval(x + (y // 14 % 2) * 6, y, 2, 2, "#ff9a8a"); p.dot(x + (y // 14 % 2) * 6, y + 4, "#6aa86a")
    # mirror: outside a nanny, in the mirror a man
    p.oval(50, 42, 33, 38, "#8a5a2a"); p.oval(50, 42, 30, 35, "#e8b04a"); p.oval(50, 42, 27, 32, "#8ac0d0"); p.shade([(30, 24), (50, 12), (70, 26), (34, 62)], "#d8f4f8", 5)
    p.oval(50, 40, 10, 13, "#f0c09a"); p.poly([(39, 36), (41, 24), (50, 21), (59, 24), (61, 36), (56, 30), (44, 30)], "#5a3a28"); p.poly([(34, 74), (38, 58), (50, 54), (62, 58), (66, 74)], "#4a7ab8"); p.rect(43, 38, 3, 2, INK); p.rect(54, 38, 3, 2, INK); p.rect(45, 47, 10, 2, "#a8463a"); p.line([(50, 40), (49, 44)], "#d89a74")
    p.rect(0, 96, W, 54, "#a86a4a"); p.rect(0, 94, W, 4, "#d89a6a")
    # nanny from behind with bun, cardigan and apron bow
    p.oval(50, 88, 13, 13, "#b8a898"); p.oval(50, 76, 7, 6, "#cfc0b0"); p.line([(42, 84), (50, 80), (58, 84)], "#8a7a6e"); p.line([(40, 90), (50, 87), (60, 90)], "#8a7a6e")
    p.poly([(26, 150), (28, 116), (40, 102), (60, 102), (72, 116), (74, 150)], "#5a8a7a"); p.poly([(40, 102), (60, 102), (56, 108), (44, 108)], "#fff6e8"); p.shade([(56, 104), (72, 116), (74, 150), (58, 150)], "#33584e", 8); p.rect(27, 132, 47, 3, "#ffffff"); p.poly([(50, 133), (39, 126), (39, 141)], "#ffffff"); p.poly([(50, 133), (61, 126), (61, 141)], "#ffffff"); p.oval(50, 133, 2, 2, "#d8c8c8")
    # vacuum cleaner and a mask with cream
    p.line([(10, 140), (22, 92), (26, 90)], "#c4ccd8", 2); p.poly([(8, 110), (18, 108), (16, 134), (6, 134)], "#c8304a"); p.poly([(2, 138), (20, 138), (22, 146), (0, 146)], "#4a4a5a"); p.rect(2, 144, 20, 2, "#ffe14a")
    p.oval(86, 122, 9, 11, "#f0c09a"); p.oval(82, 120, 2, 1.4, "#a86a4a"); p.oval(90, 120, 2, 1.4, "#a86a4a"); p.poly([(76, 126), (80, 131), (86, 130), (92, 132), (96, 126), (94, 136), (86, 140), (78, 136)], "#ffffff"); p.oval(86, 127, 2, 1, "#ff7a8a"); glasses(p, 86, 119, 3, "#6a3a4a", "#ffffff")
    return p


PACK = [("watch-out-were-mad", red_buggy), ("alien", alien), ("et", et), ("ghostbusters", ghostbusters), ("indiana-jones", indiana), ("dirty-dancing", dirty_dancing),
        ("the-neverending-story", neverending), ("karate-kid", karate_kid), ("the-goonies", goonies), ("blues-brothers", blues_brothers), ("gremlins", gremlins), ("big", big),
        ("crocodile-dundee", dundee), ("tron", tron), ("the-little-mermaid", mermaid), ("pretty-woman", pretty_woman), ("beauty-and-the-beast", beauty_beast), ("aladdin", aladdin),
        ("sister-act", sister_act), ("mrs-doubtfire", doubtfire)]
