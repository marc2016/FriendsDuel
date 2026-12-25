"""2003 to 2012."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def caribbean():
    p = Poster(81)
    p.sky(["#0a1a2e", "#1a3a4e", "#3a6a72", "#7aa89a"], 0, 96); p.glow(62, 34, 42, "#c8e8d0", .6); moon(p, 62, 32, 20, "#f0ffe8", "#c0d8c0")
    for x, y, r in ((10, 40, 18), (90, 58, 16), (24, 70, 14)):
        cloud(p, x, y, r, "#1f4250")
    # black ship with torn sails
    k = "#0c0e18"
    p.poly([(14, 82), (24, 88), (72, 88), (80, 74), (90, 72), (84, 98), (28, 100), (20, 94)], k); p.line([(14, 82), (2, 72)], k, 2)
    for x, t in ((34, 34), (52, 22), (70, 36)):
        p.line([(x, 88), (x, t)], k, 2)
        for i, y in enumerate((t + 6, t + 26)):
            w = 9 + i * 2
            p.poly([(x - w, y), (x + w, y), (x + w + 1, y + 15), (x + w - 4, y + 11), (x + w - 7, y + 17), (x, y + 12), (x - w + 5, y + 18), (x - w + 2, y + 12), (x - w - 1, y + 14)], "#1c1c2a"); p.line([(x - w, y), (x + w, y)], "#4a5468")
    p.poly([(52, 16), (64, 18), (60, 21), (64, 25), (52, 24)], k); p.dot(57, 19, "#ffffff"); p.dot(59, 20, "#ffffff"); p.dot(57, 21, "#ffffff"); p.rect(84, 66, 4, 5, "#ffd86a")
    for x in (36, 48, 60):
        p.rect(x, 92, 3, 3, "#ffb84a")
    p.sky(["#2a5a66", "#163a4e", "#0a2032"], 96, H); p.shade([(50, 96), (74, 96), (80, 132), (40, 132)], "#d8f0d8", 5); ripples(p, 100, 130, "#8ac0b8", 22)
    # skeleton hand from the sea reaching for a coin, compass, hat
    b = "#e8f0dc"
    p.line([(48, 150), (50, 132)], b, 4)
    for x1, y1, x2, y2 in ((44, 128, 38, 118), (48, 126, 45, 112), (52, 126, 53, 111), (56, 128, 61, 114), (58, 132, 67, 126)):
        p.line([(50, 133), (x1, y1), (x2, y2)], b, 2); p.oval(x1, y1, 1.6, 1.6, b); p.dot(x2, y2, "#ffffff")
    p.glow(51, 104, 18, "#ffd23f", .7); p.oval(51, 104, 9, 9, "#c8861e"); p.oval(51, 104, 7, 7, "#ffcf4a"); p.oval(51, 103, 4, 4, "#a8701a"); p.rect(49, 106, 5, 3, "#a8701a"); p.dot(49, 103, "#fff2a0"); p.dot(53, 103, "#fff2a0"); sparkle(p, 58, 97, 3)
    p.rect(8, 126, 21, 18, "#5a3a24"); p.oval(18, 135, 8, 8, "#e8d8a8"); p.poly([(18, 128), (20, 135), (18, 142), (16, 135)], "#c82a2e"); p.dot(18, 135, INK)
    p.poly([(68, 142), (72, 132), (80, 129), (90, 131), (97, 142), (90, 139), (82, 138), (74, 139)], "#5a3a24"); p.line([(70, 142), (82, 139), (96, 142)], "#c89a5a"); p.rect(74, 136, 16, 2, "#c82a2e")
    return p


def school_of_rock():
    p = Poster(82)
    p.rect(0, 0, W, 92, "#e8d8b0"); p.rect(4, 6, 92, 62, "#8a5a34"); p.rect(7, 9, 86, 56, "#1f4a3a"); p.shade([(7, 9), (93, 9), (93, 65), (7, 65)], "#2a5a48", 6)
    w = "#d8e8dc"
    # chalk: lightning, stars, guitar, notes on staves, a crown
    for y in range(18, 34, 4):
        p.line([(12, y), (38, y)], "#8ab0a0")
    for x, y in ((16, 28), (23, 24), (30, 30)):
        p.oval(x, y, 2, 1.6, w); p.line([(x + 2, y), (x + 2, y - 9)], w)
    p.line([(76, 12), (68, 26), (76, 25), (70, 40)], "#ffe98a", 2); p.line([(84, 50), (87, 42), (90, 50), (82, 45), (91, 45), (84, 50)], w); p.line([(12, 56), (10, 44), (16, 50), (20, 42), (24, 50), (30, 44), (28, 56), (12, 56)], "#ff9ab0")
    # teacher in school blazer and shorts leaps with a guitar
    n, s = "#2a2a5a", "#f0c09a"
    p.line([(48, 72), (32, 82), (22, 74)], s, 5); p.line([(54, 72), (70, 80), (78, 92)], s, 5); p.poly([(40, 64), (62, 64), (68, 78), (54, 82), (50, 76), (44, 82), (32, 80)], "#6a6a7a"); p.poly([(23, 78), (17, 78), (16, 68), (22, 70)], INK); p.poly([(76, 92), (82, 90), (88, 97), (76, 98)], INK); p.line([(26, 77), (30, 81)], "#ffffff", 5); p.line([(74, 85), (77, 90)], "#ffffff", 5)
    p.poly([(38, 40), (64, 40), (64, 68), (40, 68)], n); p.poly([(47, 40), (56, 40), (52, 52)], "#ffffff"); p.line([(52, 42), (52, 54)], "#d8303e", 2); p.oval(51, 31, 8, 9, s); p.poly([(42, 31), (42, 21), (50, 17), (60, 21), (61, 32), (58, 26), (46, 25)], "#5a3424"); p.rect(42, 21, 19, 3, n); p.oval(51, 21, 9, 4, n); p.dot(48, 30, INK); p.dot(55, 30, INK); p.oval(52, 35, 3, 2, "#7a1a24"); p.line([(62, 44), (76, 34), (80, 20)], n, 6); p.oval(80, 17, 3, 3, s)
    p.poly([(26, 58), (32, 50), (40, 56), (50, 54), (52, 62), (42, 66), (38, 74), (30, 70)], "#d8202e"); p.poly([(28, 58), (33, 53), (38, 58), (36, 66), (31, 66)], "#ffffff"); p.line([(46, 58), (74, 44)], "#c8905a", 3); p.poly([(72, 42), (82, 38), (82, 44), (75, 47)], "#5a3424"); p.line([(38, 46), (32, 56), (40, 60)], n, 5); p.oval(41, 60, 2, 2, s)
    p.sky(["#c88a5a", "#8a5a38"], 92, H)
    # class band
    for i, (x, c, h) in enumerate([(12, "#e0b85a", "#5a3424"), (35, "#e0b85a", INK), (62, "#e0b85a", "#ffd86a"), (88, "#e0b85a", "#a8401e")]):
        p.poly([(x - 10, 122), (x + 10, 122), (x + 12, 128), (x - 12, 128)], c); p.rect(x - 9, 128, 2, 20, "#8a92a4"); p.rect(x + 7, 128, 2, 20, "#8a92a4")
        sk = [s, "#8a5436", "#f4d0b0", s][i]
        p.poly([(x - 7, 122), (x - 6, 112), (x + 6, 112), (x + 7, 122)], n); p.oval(x, 106, 5, 6, sk); p.oval(x, 102, 6, 3, h); p.rect(x - 1, 113, 2, 7, "#d8303e")
        p.line([(x - 6, 114), (x - 10, 104), (x - 9, 98)], n, 3); p.line([(x - 10, 96), (x - 10, 92)], sk); p.line([(x - 7, 96), (x - 7, 92)], sk); p.rect(x - 10, 96, 4, 3, sk)
    p.rect(24, 122, 22, 3, "#ffffff")
    for x in range(26, 46, 3):
        p.rect(x, 122, 1, 2, INK)
    p.oval(88, 134, 9, 8, "#c4ccd8"); p.oval(88, 134, 7, 6, "#ffffff"); p.oval(74, 118, 6, 2, "#ffcf4a")
    return p


def charlie():
    p = Poster(83)
    p.sky(["#5a3a7a", "#a85a9a", "#ffa8b0"], 0, 74)
    # factory with chimneys on the hill
    p.rect(26, 40, 50, 34, "#4a2a4e"); p.poly([(26, 40), (34, 32), (34, 40), (44, 32), (44, 40), (54, 32), (54, 40), (64, 32), (64, 40), (76, 32), (76, 40)], "#5e3862")
    for x, h in ((30, 30), (42, 36), (56, 34), (68, 28)):
        p.rect(x, 40 - h + 6, 5, h, "#7a4a6e"); p.rect(x - 1, 40 - h + 5, 7, 2, "#ff9ac0")
        for i in range(3):
            p.oval(x + 5 + i * 5, 40 - h + 1 - i * 4, 3 + i, 2 + i, "#f4d0dc")
    for x in range(30, 74, 6):
        p.rect(x, 48, 3, 4, "#ffd86a"); p.rect(x, 58, 3, 4, "#ffd86a")
    # candy meadow with a chocolate fall and river
    p.oval(16, 84, 34, 20, "#7ad05a"); p.oval(88, 84, 34, 18, "#5cb84e"); p.rect(0, 84, W, 66, "#5cb84e")
    p.poly([(42, 72), (58, 72), (60, 92), (40, 92)], "#7a4420"); p.line([(46, 72), (45, 92)], "#a8683a", 2); p.line([(53, 72), (54, 92)], "#a8683a", 2); p.poly([(40, 90), (60, 90), (70, 108), (100, 122), (100, 142), (56, 126), (34, 110)], "#6a3818"); p.line([(42, 94), (50, 108), (76, 122), (100, 134)], "#a8683a"); p.oval(50, 92, 14, 3, "#c89a78")
    for x, y, k, c in ((10, 88, 1.2, "#ff5a8a"), (26, 82, .8, "#ffe14a"), (88, 86, 1.1, "#5ac8f0"), (74, 80, .8, "#b77bff")):
        p.line([(x, y), (x, y + 18 * k)], "#ffffff", 2); p.oval(x, y - 3 * k, 7 * k, 7 * k, c); p.oval(x, y - 3 * k, 4.5 * k, 4.5 * k, None, "#ffffff"); p.oval(x, y - 3 * k, 1.5 * k, 1.5 * k, "#ffffff")
    for x, y in ((22, 112), (84, 108), (6, 120)):
        p.poly([(x - 1, y), (x + 1, y), (x + 1, y - 8), (x + 5, y - 10), (x + 5, y - 5)], "#ff3b4f"); p.oval(x, y - 9, 6, 3, "#ff6a9a"); p.dot(x - 2, y - 10, "#ffffff"); p.dot(x + 3, y - 9, "#ffffff")
    # man in a top hat from behind with cane
    p.poly([(33, 118), (36, 100), (48, 100), (51, 118)], "#7a1a5a"); p.rect(37, 118, 4, 8, INK); p.rect(43, 118, 4, 8, INK); p.oval(42, 95, 5, 6, "#6a3a24"); p.oval(42, 91, 9, 2, INK); p.rect(37, 80, 11, 11, INK); p.rect(37, 88, 11, 2, "#a82a6a"); p.line([(50, 104), (56, 110)], "#7a1a5a", 3); p.line([(57, 108), (57, 126)], "#ffffff", 1)
    # golden ticket
    p.poly([(8, 132), (78, 124), (81, 144), (11, 150)], "#e8a01e"); p.poly([(10, 134), (76, 126), (79, 142), (13, 149)], "#ffe98a"); p.poly([(13, 137), (74, 129), (76, 140), (15, 146)], "#ffcf4a")
    for i in range(5):
        p.line([(26 + i * 2, 139 + i), (62 - i * 2, 134 + i)], "#c8861e") if i % 2 == 0 else None
    sparkle(p, 76, 126, 4); sparkle(p, 14, 138, 2); p.poly([(80, 134), (100, 130), (100, 150), (84, 150)], "#6a3818"); p.line([(90, 132), (93, 150)], "#4a2410"); p.line([(82, 141), (100, 138)], "#4a2410"); p.poly([(80, 134), (88, 132), (90, 150), (84, 150)], "#c82a4a")
    return p


def madagascar():
    p = Poster(84)
    p.sky(["#ff9a3a", "#ffc85a", "#fff0a8"], 0, 80); p.oval(50, 62, 24, 24, "#fff8dc")
    p.sky(["#3ac8c8", "#1f9ab4"], 78, 104); ripples(p, 80, 102, "#e0fff4", 20)
    palm(p, 8, 108, 78, "#8a5a34", "#1f8a4a", 10, "#5cc85a"); palm(p, 96, 110, 66, "#8a5a34", "#1f8a4a", -10, "#5cc85a")
    p.sky(["#ffe8b0", "#f0c880"], 104, H)
    # zebra
    p.oval(28, 96, 10, 12, "#ffffff"); p.poly([(23, 88), (24, 68), (33, 68), (35, 90)], "#ffffff"); p.oval(26, 66, 8, 6, "#ffffff"); p.oval(20, 69, 4, 4, "#5a4a54"); p.line([(33, 60), (37, 72), (37, 84)], INK, 3); p.poly([(29, 61), (31, 54), (34, 61)], "#ffffff"); p.dot(26, 64, INK)
    for y in range(72, 106, 6):
        p.line([(22, y), (30, y + 2)], INK, 2)
    # giraffe
    p.line([(74, 104), (72, 74), (70, 42)], "#ffb84a", 7); p.oval(66, 38, 8, 5, "#ffb84a"); p.oval(59, 40, 4, 3, "#ffe0a8"); p.line([(68, 34), (67, 28)], "#8a4a1e", 2); p.line([(72, 34), (73, 28)], "#8a4a1e", 2); p.oval(66, 35, 2, 2, "#ffffff"); p.dot(65, 35, INK); p.oval(77, 104, 9, 10, "#ffb84a")
    for x, y in ((71, 50), (73, 58), (70, 66), (74, 74), (72, 84), (75, 96), (80, 102)):
        p.rect(x - 1, y, 3, 4, "#a8541e")
    # hippo
    p.oval(88, 112, 14, 15, "#9a8ab0"); p.oval(86, 94, 8, 7, "#9a8ab0"); p.oval(83, 99, 9, 6, "#b8a8cc"); p.dot(80, 97, INK); p.dot(86, 97, INK); p.dot(83, 91, INK); p.dot(89, 91, INK); p.oval(80, 87, 2, 2, "#9a8ab0"); p.oval(91, 87, 2, 2, "#9a8ab0"); p.line([(78, 102), (88, 102)], "#6a5a80")
    # lion in front
    p.oval(50, 90, 17, 17, "#a8401e"); 
    for a in range(0, 360, 30):
        p.oval(50 + 16 * cos(a * pi / 180), 90 + 16 * sin(a * pi / 180), 4, 4, "#8a2e14")
    p.poly([(40, 100), (60, 100), (64, 124), (36, 124)], "#e8a03a"); p.oval(50, 91, 10, 11, "#e8a03a"); p.oval(50, 96, 6, 5, "#fff0c8"); p.poly([(47, 92), (53, 92), (50, 95)], "#5a2a1e"); p.line([(46, 98), (50, 99), (54, 98)], "#5a2a1e")
    for x in (45, 55):
        p.oval(x, 87, 2.6, 3, "#ffffff"); p.dot(x, 87, "#1f7ac8")
    p.oval(50, 114, 6, 8, "#ffd890")
    # broken crates, four penguins march off
    for x, y in ((4, 120), (66, 122)):
        p.rect(x, y, 28, 20, "#a8683a")
        for q in range(0, 20, 5):
            p.rect(x, y + q, 28, 4, "#c8864e")
        p.line([(x, y), (x + 27, y + 19)], "#8a5230", 2); p.poly([(x + 18, y - 1), (x + 24, y - 1), (x + 20, y + 7)], "#5a3420")
    for i, (x, h) in enumerate([(38, 1), (46, 1.15), (54, .9), (62, 1)]):
        y = 146; p.oval(x, y - 7 * h, 3.4 * h, 7 * h, INK); p.oval(x - .6, y - 6 * h, 2 * h, 5 * h, "#ffffff"); p.dot(x - 1, round(y - 11 * h), "#ffffff"); p.poly([(x - 3, y - 10 * h), (x - 6, y - 9 * h), (x - 3, y - 8 * h)], "#ffa12e"); p.rect(x - 3, y, 3, 1, "#ffa12e"); p.rect(x + 1, y, 3, 1, "#ffa12e")
    return p


def prada():
    p = Poster(85)
    p.sky(["#f4f4fa", "#d8d4e8"], 0, H)
    # office window with skyline
    p.rect(6, 6, 88, 66, "#ffffff"); p.sky(["#8ab8e0", "#ffd8c8"], 8, 70, 8, 92)
    p.r.seed(3); skyline(p, 70, "#7a86a8", "#fff2c0", 14, 44, 10); p.rect(0, 0, 6, 80, "#ece8f4"); p.rect(94, 0, 6, 80, "#ece8f4"); p.rect(36, 6, 2, 66, "#ffffff"); p.rect(64, 6, 2, 66, "#ffffff"); p.rect(0, 72, W, 8, "#c8c0dc")
    # chair from behind: only white hair and a devil's shadow on the wall
    p.poly([(34, 88), (36, 46), (42, 40), (62, 40), (68, 46), (70, 88)], "#1c1a24"); p.line([(36, 88), (38, 48)], "#5a5468"); p.oval(52, 36, 9, 9, "#f8f8ff"); p.poly([(43, 36), (44, 27), (54, 24), (62, 30), (61, 40)], "#ffffff"); p.line([(48, 28), (46, 38)], "#c4c0d8"); p.line([(54, 26), (55, 36)], "#c4c0d8")
    p.poly([(45, 28), (42, 20), (49, 25)], "#d8182e"); p.poly([(58, 26), (63, 19), (61, 29)], "#d8182e")
    # desk with coffee cups, phone, glasses and stack of magazines
    p.rect(0, 88, W, 62, "#ffffff"); p.rect(0, 88, W, 2, "#a8a0c0"); p.shade([(0, 100), (100, 100), (100, 150), (0, 150)], "#dcd8ea", 6)
    for i, c in enumerate(["#ff5f8a", "#1c1a24", "#ffd23f", "#3fa8c8", "#d8182e", "#b77bff"]):
        p.rect(6 + i % 2 * 2, 128 - i * 5, 32, 5, c); p.rect(6 + i % 2 * 2, 132 - i * 5, 32, 1, "#ffffff")
    p.rect(10, 97, 30, 5, "#f4c8d8")
    for x in (48, 58):
        p.poly([(x, 98), (x + 9, 98), (x + 8, 114), (x + 1, 114)], "#ffffff"); p.d.rectangle((x, 98, x + 8, 113), outline="#b8b0cc"); p.rect(x + 1, 103, 7, 6, "#3a8a5a"); p.rect(x - 1, 96, 11, 3, "#3a3448")
    # red handbag with a pointed tail
    p.d.arc((66, 96, 92, 124), 180, 360, fill="#a80e24", width=2); p.poly([(62, 112), (96, 112), (99, 142), (59, 142)], "#d8182e"); p.shade([(80, 112), (96, 112), (99, 142), (82, 142)], "#8a0c20", 9); p.poly([(62, 112), (96, 112), (90, 124), (68, 124)], "#ff3b4f"); p.rect(76, 121, 6, 6, "#ffcf4a"); p.line([(60, 138), (50, 146), (38, 142), (32, 132), (36, 124)], "#d8182e", 2); p.poly([(36, 116), (31, 125), (41, 125)], "#d8182e")
    glasses(p, 24, 142, 6, INK, "#8a86a0"); p.rect(44, 122, 9, 3, "#c8c0dc")
    return p


def museum_night():
    p = Poster(86)
    p.sky(["#141030", "#2a2050", "#4a3a78"], 0, 110)
    for x in (4, 84):
        p.rect(x, 14, 12, 92, "#6a5e96"); p.rect(x, 14, 3, 92, "#9a8ec8"); p.rect(x - 3, 8, 18, 6, "#8a7eb8"); p.rect(x - 3, 104, 18, 6, "#8a7eb8")
        for q in (5, 8):
            p.line([(x + q, 15), (x + q, 103)], "#4a3e70")
    p.d.chord((26, 4, 74, 60), 180, 360, fill="#1c2a5a"); p.rect(26, 30, 49, 16, "#1c2a5a"); moon(p, 60, 22, 7)
    for x in (38, 50, 62):
        p.line([(x, 6), (x, 45)], "#6a5e96")
    p.line([(26, 30), (74, 30)], "#6a5e96")
    p.sky(["#5a4a7a", "#3a2e58"], 108, H)
    for i in range(-2, 9):
        p.line([(i * 16, 108), (50 + (i * 16 - 50) * 1.9, 150)], "#6a5a8e")
    # dinosaur skeleton that wants to play fetch
    b = "#f4ecd8"
    p.line([(96, 72), (84, 78), (70, 74), (56, 64), (46, 50), (40, 42)], b, 3)
    for x, y in ((52, 60), (58, 66), (64, 71), (70, 74), (76, 77), (84, 78), (90, 75)):
        p.oval(x, y, 2, 2, b)
    for i, (x, y) in enumerate([(56, 66), (61, 70), (66, 73), (71, 75)]):
        p.line([(x, y), (x - 5, y + 9), (x - 1, y + 15 - i)], b, 1)
    p.poly([(44, 36), (38, 30), (24, 32), (14, 40), (14, 45), (30, 46), (42, 46)], b); p.oval(35, 36, 3, 3, INK); p.oval(35, 36, 1, 1, "#ff8a3a"); p.oval(20, 39, 1.4, 1, INK); p.poly([(18, 52), (34, 54), (42, 47), (40, 58), (22, 58)], b)
    for x in range(16, 38, 4):
        p.poly([(x, 46), (x + 2, 46), (x + 1, 50)], b)
    p.line([(74, 77), (70, 92), (76, 100), (74, 112)], b, 3); p.line([(80, 78), (86, 92), (82, 102), (88, 112)], b, 3); p.line([(70, 113), (77, 113)], b, 2); p.line([(84, 113), (92, 113)], b, 2); p.line([(52, 64), (46, 70), (43, 68)], b, 2)
    # night guard with a torch and the bone
    p.shade([(28, 104), (62, 42), (98, 74)], "#fff6b0", 4)
    person(p, 20, 140, 44, "#2a3a7a", la=(-.2, -.42), ra=(.24, -.72), head="#f0c09a"); p.rect(15, 97, 11, 3, "#1c2448"); p.poly([(16, 97), (18, 93), (25, 93), (26, 97)], "#1c2448"); p.rect(28, 105, 6, 3, "#c4ccd8"); p.rect(16, 119, 9, 1, INK); p.dot(24, 110, "#ffd23f"); p.oval(12, 122, 2, 3, "#c4ccd8")
    p.line([(48, 134), (62, 128)], b, 3)
    for x, y in ((47, 132), (48, 136), (62, 126), (63, 130)):
        p.oval(x, y, 2, 2, b)
    # tiny cowboy and tiny roman; small monkey with keys
    person(p, 40, 146, 11, "#c8864e", w=2); p.oval(40, 135, 3, 1, "#8a5a30"); person(p, 72, 146, 11, "#c82a3e", w=2); p.line([(70, 135), (74, 135)], "#ff5a4a", 2)
    p.oval(88, 138, 5, 7, "#8a5a3a"); p.oval(88, 129, 5, 5, "#8a5a3a"); p.oval(88, 130, 3, 3, "#f0c8a0"); p.dot(87, 129, INK); p.dot(89, 129, INK); p.line([(84, 136), (79, 131)], "#8a5a3a", 2); p.oval(78, 129, 3, 3, None, "#ffcf4a"); p.line([(77, 132), (75, 136)], "#ffcf4a"); p.line([(79, 132), (80, 136)], "#ffcf4a")
    return p


def cars():
    p = Poster(87)
    p.sky(["#3a5ac0", "#c86a9a", "#ff9a5a", "#ffd88a"], 0, 82)
    p.poly([(0, 84), (0, 44), (8, 40), (24, 40), (28, 56), (38, 84)], "#c8502e"); p.poly([(60, 84), (68, 60), (72, 34), (82, 30), (96, 32), (100, 40), (100, 84)], "#c8502e"); p.poly([(72, 34), (82, 30), (96, 32), (100, 40), (84, 38)], "#ff8a4a"); p.poly([(0, 44), (8, 40), (24, 40), (20, 46)], "#ff8a4a"); p.line([(50, 84), (52, 74), (60, 70)], "#8a3420")
    # neon motel cone, old road
    p.poly([(34, 84), (40, 62), (46, 84)], "#ffb84a"); p.rect(36, 74, 8, 3, "#ffffff"); p.rect(32, 84, 16, 2, "#e07a2e"); p.line([(52, 84), (52, 58)], "#4a3448", 2); p.rect(48, 50, 16, 9, "#2a1f48"); p.d.rectangle((48, 50, 63, 58), outline="#3fe0e8"); p.line([(51, 55), (57, 55), (55, 53)], "#ff5fb0"); p.line([(57, 55), (55, 57)], "#ff5fb0")
    p.sky(["#e0a05a", "#b8703a"], 82, H); p.poly([(44, 84), (54, 84), (100, 134), (100, 150), (0, 150), (0, 126)], "#4a4658"); p.poly([(48, 84), (50, 84), (56, 150), (44, 150)], "#ffe14a"); p.shade([(48, 92), (51, 92), (52, 104), (48, 104)], "#4a4658", 16)
    # red racer, front view, no face
    r, d = "#e0202e", "#8a101e"
    p.oval(50, 141, 44, 5, "#2a2638")
    p.poly([(26, 104), (34, 88), (66, 88), (74, 104)], r); p.poly([(30, 103), (36, 91), (64, 91), (70, 103)], "#9ad8f0"); p.poly([(30, 103), (36, 91), (46, 91), (38, 103)], "#e0f8ff"); p.rect(22, 84, 56, 3, d); p.rect(30, 86, 3, 6, d); p.rect(67, 86, 3, 6, d)
    p.poly([(12, 116), (24, 103), (76, 103), (88, 116), (90, 134), (10, 134)], r); p.poly([(24, 103), (76, 103), (82, 109), (18, 109)], "#ff5a4e"); p.poly([(44, 103), (56, 103), (60, 124), (40, 124)], "#ffd23f"); p.poly([(46, 103), (50, 103), (48, 124), (42, 124)], "#ff8a1e")
    p.poly([(16, 116), (32, 119), (30, 124), (16, 122)], "#fff6c0"); p.poly([(84, 116), (68, 119), (70, 124), (84, 122)], "#fff6c0"); p.rect(26, 126, 48, 5, INK); p.rect(10, 132, 80, 4, d)
    for x in (10, 78):
        p.rect(x, 128, 12, 14, INK); p.rect(x + 2, 131, 8, 1, "#e0202e")
    for x in range(26, 74, 4):
        p.rect(x, 128, 2, 1, "#5a5468")
    # rusty tow truck behind, golden cup
    p.poly([(76, 88), (80, 78), (90, 78), (92, 88), (99, 88), (99, 98), (76, 98)], "#a8683a"); p.rect(82, 80, 7, 6, "#9ad8f0"); p.line([(97, 88), (92, 70), (86, 72)], "#7a4a2a", 2); p.line([(86, 72), (86, 77)], "#c4ccd8"); p.oval(80, 99, 3, 3, INK); p.oval(95, 99, 3, 3, INK)
    p.poly([(6, 92), (18, 92), (16, 100), (12, 103), (8, 100)], "#ffcf4a"); p.rect(11, 102, 3, 5, "#e8a01e"); p.rect(8, 107, 9, 2, "#c8861e"); p.d.arc((2, 92, 8, 99), 90, 270, fill="#ffcf4a"); p.d.arc((16, 92, 22, 99), 270, 90, fill="#ffcf4a")
    return p


def ratatouille():
    p = Poster(88)
    p.sky(["#1f2a6a", "#5a4a9a", "#e08a9a", "#ffd0a0"], 0, 76)
    # Paris through the kitchen window
    p.line([(60, 74), (68, 40), (71, 18)], "#4a3a6a", 2); p.line([(84, 74), (76, 40), (73, 18)], "#4a3a6a", 2); p.rect(64, 56, 17, 2, "#4a3a6a"); p.rect(67, 40, 11, 2, "#4a3a6a"); p.line([(72, 18), (72, 10)], "#4a3a6a"); p.dot(72, 9, "#fff2a0"); p.d.arc((62, 62, 82, 84), 180, 360, fill="#4a3a6a")
    for x, h in ((2, 18), (14, 26), (28, 16), (42, 22), (88, 22)):
        p.rect(x, 76 - h, 13, h, "#6a4a7a"); p.poly([(x, 76 - h), (x + 2, 70 - h), (x + 11, 70 - h), (x + 13, 76 - h)], "#3a3a5a")
        for y in range(80 - h, 74, 6):
            p.rect(x + 3, y, 2, 3, "#ffd86a"); p.rect(x + 8, y, 2, 3, "#ffd86a")
    p.rect(0, 0, 4, 78, "#8a5a3a"); p.rect(96, 0, 4, 78, "#8a5a3a"); p.rect(0, 0, W, 4, "#8a5a3a"); p.rect(48, 0, 3, 78, "#8a5a3a"); p.rect(0, 76, W, 5, "#a8704a")
    # copper pans
    for x, r in ((14, 7), (32, 6)):
        p.line([(x, 4), (x, 16)], "#c4ccd8"); p.oval(x, 16 + r, r, r, "#c86a2e"); p.oval(x - 2, 14 + r, r * .5, r * .5, "#ffb07a")
    p.rect(0, 81, W, 69, "#e8e0d0")
    for y in range(81, 104, 8):
        for x in range((y // 8 % 2) * 6 - 6, 100, 12):
            p.d.rectangle((x, y, x + 11, y + 7), outline="#c8bcb0")
    p.rect(0, 104, W, 46, "#8a5a3a"); p.rect(0, 104, W, 3, "#c88a5a")
    # soup pot, stove flame
    p.rect(10, 112, 38, 24, "#b8c0cc"); p.rect(10, 112, 6, 24, "#e8ecf4"); p.rect(40, 112, 8, 24, "#7a8494"); p.oval(29, 112, 19, 4, "#e8ecf4"); p.oval(29, 112, 16, 3, "#ff9a3a"); p.rect(6, 118, 5, 3, "#5a6474"); p.rect(47, 118, 5, 3, "#5a6474")
    for x, y in ((22, 111), (33, 112), (28, 113)):
        p.oval(x, y, 2, 1, "#3fae54")
    for x in range(14, 46, 6):
        p.poly([(x, 142), (x + 2, 136), (x + 4, 142)], "#3a8aff")
    # chef's hat with ears, whiskers and tail
    p.oval(72, 76, 11, 9, "#ffffff"); p.oval(63, 81, 8, 7, "#ffffff"); p.oval(82, 81, 8, 7, "#ffffff"); p.poly([(60, 82), (86, 82), (84, 98), (62, 98)], "#ffffff"); p.shade([(76, 78), (90, 80), (84, 98), (76, 98)], "#c8c8dc", 7); p.rect(61, 96, 24, 4, "#e0e0f0")
    g, l = "#6a7a9a", "#a8b4cc"
    p.oval(73, 112, 10, 13, g); p.oval(73, 115, 6, 9, l); p.oval(73, 101, 9, 8, g); p.oval(64, 96, 4, 4, "#ffa8b0"); p.oval(82, 96, 4, 4, "#ffa8b0"); p.oval(73, 105, 4, 3, l); p.oval(73, 103, 2, 1.4, "#ff7a8a"); p.dot(69, 100, INK); p.dot(77, 100, INK); p.line([(68, 105), (60, 104)], "#e8ecf4"); p.line([(78, 105), (86, 104)], "#e8ecf4")
    p.line([(82, 120), (92, 122), (95, 112), (90, 106)], "#ff9aa8", 2); p.line([(64, 110), (54, 108), (48, 102)], g, 3); p.line([(47, 90), (47, 104)], "#c89a5a", 2); p.oval(47, 106, 3, 4, "#c89a5a"); p.oval(68, 125, 4, 2, "#ffa8b0"); p.oval(78, 125, 4, 2, "#ffa8b0")
    # the dish: fanned vegetable slices
    p.oval(72, 140, 24, 6, "#ffffff"); p.oval(72, 139, 19, 4, "#e8d8d0")
    for i in range(11):
        p.oval(58 + i * 2.7, 137 - abs(5 - i) * -.4, 3, 4, ["#e0302e", "#7ab84a", "#ffd23f", "#6a3a7a"][i % 4])
    p.line([(72, 132), (70, 127)], "#3fae54"); p.line([(72, 132), (75, 128)], "#3fae54")
    return p


def wall_e():
    p = Poster(89)
    p.sky(["#8a5a3a", "#c88a4a", "#f0c070", "#ffe8b0"], 0, 100)
    # towers of rubbish cubes
    for x, w, h in ((0, 18, 78), (20, 12, 54), (76, 14, 62), (90, 14, 88)):
        for y in range(100 - h, 100, 6):
            for q in range(0, w, 6):
                p.rect(x + q, y, 5, 5, p.r.choice(["#8a5a3e", "#a8704a", "#74503e", "#9a6a4a"]))
    p.oval(52, 30, 11, 11, "#fff6dc")
    p.poly([(0, 104), (30, 96), (64, 100), (100, 94), (100, 150), (0, 150)], "#a8703e"); p.shade([(0, 114), (100, 108), (100, 150), (0, 150)], "#7a4c2e", 7)
    # sleek white floating probe, no face
    p.glow(74, 56, 18, "#c8f0ff", .7); p.oval(74, 60, 9, 13, "#ffffff"); p.shade([(76, 48), (84, 58), (78, 72), (74, 72)], "#b8d0e4", 8); p.oval(74, 44, 8, 6, "#ffffff"); p.oval(74, 44, 6, 3, "#0c1430"); p.dot(71, 44, "#3fc8ff"); p.dot(72, 43, "#3fc8ff"); p.dot(77, 44, "#3fc8ff"); p.dot(76, 43, "#3fc8ff"); p.line([(64, 52), (60, 62)], "#ffffff", 3); p.line([(84, 52), (89, 62)], "#ffffff", 3)
    # rusty cube robot on tracks with binocular eyes
    y1, y2 = "#e8a02e", "#a8641e"
    p.rect(22, 96, 34, 28, y1); p.shade([(40, 96), (56, 96), (56, 124), (40, 124)], y2, 7); p.rect(22, 96, 34, 3, "#ffd070"); p.rect(26, 103, 26, 12, y2); p.rect(28, 105, 14, 3, "#5a3a1e"); p.rect(45, 105, 5, 5, "#ff3b4f")
    p.line([(39, 96), (39, 84), (42, 80)], "#8a92a4", 3); p.poly([(26, 70), (38, 72), (40, 82), (28, 82)], "#c4ccd8"); p.poly([(42, 72), (54, 70), (54, 82), (42, 82)], "#c4ccd8"); p.oval(33, 77, 4, 4, INK); p.oval(48, 77, 4, 4, INK); p.dot(32, 75, "#ffffff"); p.dot(47, 75, "#ffffff"); p.oval(33, 78, 1, 1, "#5a7a9a"); p.oval(48, 78, 1, 1, "#5a7a9a")
    for x in (12, 56):
        p.poly([(x + 5, 112), (x + 13, 130), (x + 10, 136), (x, 136), (x - 2, 130)], "#3a3440"); p.oval(x + 5, 128, 4, 4, "#8a92a4"); p.oval(x + 5, 117, 2, 2, "#8a92a4")
    p.line([(56, 104), (66, 108), (70, 116)], "#8a92a4", 3)
    # boot with a seedling, a small cockroach, old film light bulb
    p.poly([(68, 118), (80, 118), (81, 130), (90, 134), (90, 140), (68, 140)], "#7a4a2e"); p.rect(68, 138, 23, 3, "#3a2418"); p.line([(80, 122), (84, 121)], "#e8d0a8"); p.line([(80, 126), (85, 125)], "#e8d0a8"); p.rect(69, 116, 11, 3, "#4a2a1a"); p.line([(74, 117), (74, 106)], "#5cc84a", 2); p.poly([(74, 109), (66, 104), (68, 100), (74, 105)], "#7ae05a"); p.poly([(74, 107), (82, 101), (83, 106), (75, 110)], "#5cc84a"); p.glow(74, 104, 12, "#c8ff9a", .5)
    p.oval(46, 143, 4, 2, "#5a2e1e"); p.line([(42, 142), (38, 139)], "#5a2e1e"); p.line([(42, 143), (37, 143)], "#5a2e1e"); p.oval(14, 143, 3, 3, "#fff2a0"); p.rect(12, 146, 4, 3, "#8a92a4")
    return p


def kung_fu_panda():
    p = Poster(90)
    p.sky(["#e85a3a", "#ff9a4a", "#ffd87a", "#fff2c0"], 0, 100); p.oval(50, 48, 30, 30, "#ffe8a0")
    # misty mountains with a temple and stairs
    for pts, c in (([(0, 100), (8, 52), (16, 44), (24, 60), (32, 100)], "#c8807a"), ([(66, 100), (76, 40), (84, 30), (92, 44), (100, 60), (100, 100)], "#a8606a")):
        p.poly(pts, c)
    p.rect(76, 26, 16, 6, "#7a2430"); p.poly([(72, 26), (76, 21), (92, 21), (97, 26)], "#4a1a2a"); p.poly([(76, 20), (80, 15), (89, 15), (92, 20)], "#4a1a2a"); p.line([(84, 32), (80, 50), (88, 66), (78, 84), (82, 100)], "#ffe0b0")
    for x, y, r in ((14, 90, 14), (44, 96, 16), (82, 92, 15)):
        cloud(p, x, y, r, "#fff2dc", "#f0c8a0")
    # peach tree blossoms in the corner
    p.line([(0, 8), (20, 14), (34, 8)], "#5a2a24", 3); p.line([(12, 11), (16, 24)], "#5a2a24", 2)
    for x, y in ((20, 14), (28, 8), (34, 9), (16, 24), (8, 6), (14, 16), (24, 20)):
        p.oval(x, y, 3, 2, "#ff9ac0"); p.dot(x, y, "#ffffff")
    # panda in a kick, silhouette with patches
    k, w = "#17131f", "#ffffff"
    p.line([(40, 104), (32, 118), (36, 134)], k, 10); p.line([(56, 102), (74, 100), (90, 88)], k, 10); p.poly([(86, 80), (95, 82), (94, 94), (87, 93)], k)
    p.oval(47, 88, 19, 20, w); p.shade([(52, 70), (68, 88), (54, 108), (44, 108)], "#d0c8d8", 6); p.poly([(28, 98), (66, 96), (66, 106), (30, 108)], "#a8642e"); p.line([(30, 101), (66, 99)], "#d8984a"); p.line([(34, 78), (18, 72), (12, 58)], k, 9); p.line([(60, 78), (74, 70), (70, 56)], k, 9)
    p.oval(47, 62, 16, 14, w); p.oval(33, 51, 5, 5, k); p.oval(60, 50, 5, 5, k); p.oval(41, 61, 5, 5, k); p.oval(54, 61, 5, 5, k); p.oval(42, 60, 1.6, 1.6, "#5cf08a"); p.oval(53, 60, 1.6, 1.6, "#5cf08a"); p.oval(47, 67, 2, 1.6, k); p.line([(42, 71), (47, 73), (52, 70)], k)
    p.sky(["#8a3a2a", "#5a2424"], 134, H); p.rect(0, 132, W, 2, "#ffcf4a"); p.rect(26, 131, 18, 4, k)
    # steaming noodle bowl with chopsticks, dumpling in the air
    p.d.chord((58, 116, 90, 148), 0, 180, fill="#d8202e"); p.oval(74, 132, 16, 3, "#fff0c0"); p.line([(62, 131), (70, 133), (76, 130), (84, 132)], "#e0a84a"); p.rect(68, 146, 13, 3, "#8a101e"); p.line([(82, 131), (96, 112)], "#8a5a30", 1); p.line([(79, 131), (91, 110)], "#8a5a30", 1); p.rect(66, 139, 16, 1, "#ffcf4a")
    for x in (66, 74):
        p.line([(x, 127), (x + 2, 123), (x, 119), (x + 2, 115)], "#ffffff")
    p.oval(8, 44, 5, 4, "#fff6e0"); p.line([(5, 41), (8, 39), (11, 41)], "#d8b890"); p.oval(16, 144, 4, 3, "#fff6e0")
    return p


def mamma_mia():
    p = Poster(91)
    p.sky(["#2a8ae0", "#6ac0f4", "#d0f0fa"], 0, 62)
    p.oval(82, 14, 8, 8, "#fff2a0"); p.sky(["#1fa8d0", "#1580b8", "#0f5a98"], 60, 104); ripples(p, 62, 102, "#c8f4fa", 26)
    p.poly([(0, 62), (12, 54), (30, 58), (44, 62)], "#6a9ab8")
    # rocky headland with a white chapel on top and a winding stair
    p.poly([(44, 104), (52, 70), (60, 52), (70, 40), (84, 40), (92, 52), (100, 60), (100, 104)], "#c8a880"); p.shade([(72, 42), (92, 52), (100, 60), (100, 104), (76, 104)], "#8a6a54", 7); p.poly([(60, 52), (70, 40), (84, 40), (92, 50), (80, 48), (68, 52)], "#7ab05a")
    p.rect(68, 26, 16, 15, "#ffffff"); p.d.chord((68, 16, 83, 36), 180, 360, fill="#2a6ad0"); p.line([(76, 16), (76, 10)], "#ffffff"); p.line([(74, 12), (78, 12)], "#ffffff"); p.rect(74, 33, 4, 8, "#2a6ad0"); p.rect(84, 30, 4, 11, "#ffffff")
    st = [(76, 41), (70, 50), (80, 58), (66, 68), (78, 78), (60, 90), (50, 104)]
    p.line(st, "#fff2d8", 2)
    for i, (x, y) in enumerate([(72, 47), (77, 56), (71, 64), (74, 75), (66, 86), (56, 97)]):
        person(p, x, y + 1, 8, ["#ffffff", "#ff5a8a", "#3fe0e8", "#ffe14a", "#ff8a3a", "#b77bff"][i], w=1)
    # jetty with three women dancing, arms up
    p.poly([(0, 118), (100, 108), (100, 126), (0, 138)], "#c89a64")
    for i in range(12):
        p.line([(i * 9, 117 - i), (i * 9 - 3, 137 - i)], "#8a6440")
    p.line([(0, 138), (100, 126)], "#6a4a30", 2)
    for x in (10, 40, 72, 95):
        p.rect(x, 130 - x // 12, 4, 20, "#6a4a30")
    for x, c, d, h, s in ((24, "#3a7ad8", "#ffe07a", 44, 1), (48, "#ff4a9a", "#a8401e", 48, 0), (72, "#ffd23f", "#4a2a1e", 44, -1)):
        y = 126 - x // 10
        sk = "#f0c09a"
        person(p, x, y, h, c, la=(-.26, -1.08), ra=(.26, -1.08), ll=(-.22, 0), rl=(.22, 0), head=sk); p.oval(x, y - h * .96, h * .11, h * .07, d); p.oval(x - s * 4, y - h * .86, h * .05, h * .1, d)
        for q in (-1, 1):
            p.oval(x + q * h * .26, y - h * 1.1, 2, 2, sk); p.poly([(x + q * h * .15, y - 9), (x + q * h * .32, y), (x + q * h * .12, y)], c); p.dot(round(x + q * 3), round(y - h * .6), "#ffffff")
    
    for i in range(3):  # invitations to three men
        x = 18 + i * 26
        p.poly([(x, 142), (x + 18, 140), (x + 19, 149), (x + 1, 150)], "#fff6e8"); p.line([(x, 142), (x + 10, 146), (x + 18, 140)], "#d8b8a8"); p.oval(x + 10, 146, 1.6, 1.6, "#ff4a6a")
    for x, y in ((12, 86), (90, 90), (36, 76)):
        p.oval(x, y, 2, 1.6, "#ffe14a"); p.line([(x + 2, y), (x + 2, y - 8), (x + 5, y - 6)], "#ffe14a")
    return p


def avatar():
    p = Poster(92)
    p.sky(["#0a1438", "#1a3a7a", "#2a7a9a", "#5ac8b8"], 0, 110); p.stars(40, 50)
    p.oval(20, 22, 22, 22, "#5a7ac0"); p.shade([(20, 0), (42, 22), (20, 44), (28, 22)], "#1a2a5a", 9); p.line([(0, 18), (38, 14)], "#8ab0e8", 2); p.line([(0, 28), (40, 26)], "#3a5aa0", 2); p.oval(50, 10, 4, 4, "#c8e0f0")
    # floating rocks with waterfalls
    for x, y, w in ((70, 44, 22), (38, 62, 12), (92, 76, 13)):
        p.poly([(x - w, y), (x + w, y), (x + w * .6, y + w * .7), (x + w * .1, y + w * 1.3), (x - w * .5, y + w * .7)], "#4a5a74"); p.shade([(x, y), (x + w, y), (x + w * .6, y + w * .7), (x + w * .1, y + w * 1.3)], "#2a3450", 9); p.oval(x, y - 1, w, w * .3, "#3fae6a"); p.oval(x - w * .3, y - 3, w * .5, w * .25, "#7ae08a")
        p.line([(x + w * .4, y), (x + w * .4, y + w * 1.7)], "#d8f8ff", 2); p.line([(x - w * .6, y + w * .4), (x - w * .6, y + w * 1.2)], "#2f7a4a")
    # rider on a flying beast
    p.poly([(28, 38), (42, 30), (52, 34), (62, 26), (54, 40), (44, 42)], "#ff7a3a"); p.poly([(28, 38), (14, 46), (30, 44), (40, 42)], "#3ac8e0"); p.line([(52, 36), (58, 44), (62, 44)], "#3ac8e0", 2); person(p, 45, 35, 12, "#1a4a9a", w=2)
    # glowing jungle
    p.rect(0, 108, W, 42, "#0c1c3a")
    p.poly([(0, 150), (0, 92), (6, 100), (12, 150)], "#101f40")
    for i in range(12):
        x = i * 9 - 2; h = 18 + (i * 13) % 22; c = ["#3fe0c8", "#b77bff", "#5cf07a", "#ff7fd0"][i % 4]
        p.line([(x, 150), (x + 3, 150 - h * .6), (x + 8, 150 - h)], c, 1); p.oval(x + 9, 150 - h, 2.6, 2.6, c); p.glow(x + 9, 150 - h, 7, c, .5)
    # blue hand touching a floating seed
    b, l = "#3a7ad0", "#6ab0f0"
    p.line([(100, 140), (82, 128), (68, 122)], b, 11); p.oval(66, 120, 8, 7, b)
    for pts in ([(62, 118), (50, 114), (42, 112)], [(62, 122), (50, 121), (43, 121)], [(64, 126), (54, 128), (48, 129)], [(66, 115), (60, 106), (56, 101)]):
        p.line(pts, b, 4); p.line(pts, l, 1)
    for x, y in ((74, 121), (82, 126), (90, 133), (68, 118)):
        p.dot(x, y, "#d8ffff")
    p.line([(84, 122), (80, 131)], "#1f4a96", 2); p.line([(92, 128), (88, 138)], "#1f4a96", 2)
    p.glow(34, 104, 20, "#e8fff8", .8); p.oval(34, 104, 2, 2, "#ffffff")
    for a in range(0, 360, 30):
        p.line([(34, 104), (34 + 9 * cos(a * pi / 180), 104 + 9 * sin(a * pi / 180))], "#d8fff4"); p.dot(round(34 + 10 * cos(a * pi / 180)), round(104 + 10 * sin(a * pi / 180)), "#ffffff")
    return p


def up():
    p = Poster(93)
    p.sky(["#3a9ae8", "#8acaf4", "#e8f8ff"], 0, H)
    for x, y, r in ((10, 40, 12), (92, 24, 13), (88, 96, 14), (8, 116, 15), (60, 146, 24), (24, 148, 20)):
        cloud(p, x, y, r, "#ffffff", "#c0e0f4")
    # table mountain with the waterfall, far away
    p.poly([(62, 128), (64, 106), (70, 100), (94, 100), (100, 104), (100, 128)], "#a87a6a"); p.poly([(64, 106), (70, 100), (94, 100), (100, 104), (90, 105)], "#6aa85a"); p.rect(74, 101, 3, 28, "#ffffff"); p.shade([(84, 102), (100, 105), (100, 128), (86, 128)], "#7a5450", 7)
    # hundreds of balloons
    cols = ["#ff3b4f", "#ffe14a", "#3fdc7a", "#3fa8ff", "#ff7fd0", "#ffa12e", "#b77bff", "#3fe0e8"]
    pts = []
    for _ in range(190):
        a, r = p.r.random() * 2 * pi, p.r.random() ** .5
        pts.append((46 + 30 * r * cos(a), 36 + 29 * r * sin(a)))
    for i, (x, y) in enumerate(pts):
        if i % 6 == 0:
            p.line([(x, max(y, 40)), (46, 82)], "#ffffff")
    for i, (x, y) in enumerate(sorted(pts, key=lambda q: q[1])):
        p.oval(x, y, 3.4, 4, cols[(i * 5) % 8]); p.dot(round(x - 1), round(y - 2), "#ffffff")
    # little house with garden hose hanging
    p.poly([(32, 92), (46, 80), (60, 92)], "#7a4a8a"); p.rect(34, 92, 25, 16, "#8ad0a0"); p.poly([(40, 92), (47, 85), (54, 92)], "#ffe07a"); p.rect(45, 88, 4, 3, "#5a8ab0"); p.rect(38, 96, 6, 6, "#ffffff"); p.rect(39, 97, 4, 4, "#5a8ab0"); p.rect(49, 96, 6, 12, "#c8503a"); p.rect(32, 107, 29, 3, "#fff2dc"); p.poly([(34, 110), (58, 110), (54, 116), (38, 116)], "#a8785a"); p.rect(54, 82, 4, 7, "#c86a4a"); p.dot(53, 102, "#ffd23f")
    p.line([(46, 116), (44, 128), (48, 138)], "#5cc84a")
    # old man with a cane and a boy scout hang from the hose
    
    p.line([(48, 126), (48, 132)], "#5a4a44", 4); p.oval(48, 123, 2.6, 2.6, "#f0c8a8"); p.rect(46, 119, 5, 2, "#e8e8f0"); p.line([(47, 132), (46, 138)], "#3a3034", 2); p.line([(50, 132), (51, 138)], "#3a3034", 2); p.oval(38, 130, 3, 4, "#c89a4a"); p.oval(38, 125, 2.4, 2.4, "#f0c8a0"); p.oval(38, 123, 3, 1, "#ffd23f"); p.line([(40, 127), (45, 122)], "#c89a4a", 2)
    # bright exotic bird
    p.poly([(12, 84), (20, 76), (26, 80), (22, 88)], "#3fa8ff"); p.line([(22, 78), (26, 66)], "#ff7fd0", 2); p.oval(26, 64, 3, 2.4, "#3fdc7a"); p.poly([(28, 63), (34, 65), (28, 66)], "#ffa12e"); p.poly([(14, 82), (2, 78), (6, 88)], "#ffe14a"); p.line([(17, 87), (15, 94)], "#ffa12e"); p.line([(20, 87), (20, 94)], "#ffa12e")
    return p


def hangover():
    p = Poster(94)
    p.sky(["#ffd8a0", "#f0b87a"], 0, 100)
    # hotel room window onto the strip
    p.rect(8, 6, 84, 48, "#fff2dc"); p.sky(["#2a1a5a", "#8a3a8a", "#ff8a6a"], 9, 51, 11, 89)
    for x, h, c in ((14, 26, "#ffcf4a"), (28, 34, "#ff5fb0"), (56, 30, "#3fe0e8"), (72, 24, "#ff8a3a")):
        p.rect(x, 51 - h, 11, h, "#1c1238"); p.d.rectangle((x, 51 - h, x + 10, 51), outline=c)
        for y in range(54 - h, 50, 4):
            p.rect(x + 2, y, 7, 1, c)
    p.poly([(41, 51), (48, 34), (55, 51)], "#4a3a8a"); p.line([(48, 34), (48, 12)], "#ffffff"); p.oval(82, 24, 5, 5, None, "#ffffff"); p.rect(48, 6, 3, 48, "#fff2dc")
    p.rect(0, 98, W, 52, "#8a2a4a")
    for x in range(-10, 110, 14):
        for y in range(104, 150, 14):
            p.poly([(x + (y // 14 % 2) * 7, y), (x + 5 + (y // 14 % 2) * 7, y - 4), (x + 10 + (y // 14 % 2) * 7, y), (x + 5 + (y // 14 % 2) * 7, y + 4)], "#b0405e")
    # sofa with three wrecked friends, only shapes
    p.rect(6, 72, 88, 34, "#f4ece4"); p.rect(2, 80, 10, 28, "#dcd0c8"); p.rect(88, 80, 10, 28, "#dcd0c8"); p.rect(10, 90, 80, 5, "#dcd0c8")
    for x, c, hr in ((26, "#4a7ab8", "#6a4428"), (50, "#e8e8f0", "#8a5a34"), (74, "#3a3a4a", "#2a1c18")):
        p.poly([(x - 9, 104), (x - 8, 80), (x + 8, 80), (x + 9, 104)], c); p.oval(x + 1, 72, 6, 7, "#f0c09a"); p.oval(x + 1, 67, 7, 4, hr); p.line([(x - 8, 82), (x - 13, 96)], c, 4); p.line([(x + 8, 82), (x + 12, 97)], c, 4); p.rect(x - 7, 104, 6, 14, "#3a3448"); p.rect(x + 2, 104, 6, 14, "#3a3448")
    p.rect(22, 71, 4, 1, INK); p.rect(28, 71, 4, 1, INK); glasses(p, 51, 71, 2, "#3a3448", "#ffffff"); p.rect(48, 76, 6, 2, "#ffffff"); p.rect(51, 76, 1, 2, INK); p.oval(75, 77, 6, 4, "#2a1c18"); glasses(p, 75, 71, 2.6, INK, "#ff9a3a"); p.rect(70, 84, 9, 12, "#3a7ae0"); p.oval(75, 84, 3, 3, "#ffd8c0"); p.dot(74, 84, INK); p.dot(76, 84, INK)
    # tiger, hen, bottles, chips, balloon
    p.oval(40, 131, 18, 9, "#ff9a2e"); p.oval(18, 126, 10, 9, "#ff9a2e"); p.oval(18, 130, 6, 4, "#ffffff"); p.oval(11, 118, 3, 3, "#ff9a2e"); p.oval(25, 118, 3, 3, "#ff9a2e"); p.dot(14, 125, INK); p.dot(22, 125, INK); p.poly([(16, 128), (20, 128), (18, 130)], "#ff7a8a"); p.line([(18, 117), (18, 121)], INK, 1); p.line([(15, 118), (16, 121)], INK); p.line([(21, 118), (20, 121)], INK)
    for x in range(30, 56, 5):
        p.line([(x, 123), (x + 1, 133)], INK, 2)
    p.line([(57, 130), (68, 134), (74, 128)], "#ff9a2e", 3); p.line([(66, 133), (67, 135)], INK, 2); p.rect(20, 136, 10, 4, "#ff9a2e"); p.rect(46, 137, 12, 4, "#ff9a2e")
    p.rect(80, 126, 5, 14, "#2f8a4a"); p.rect(81, 120, 3, 6, "#2f8a4a"); p.rect(80, 131, 5, 5, "#fff2dc"); p.poly([(64, 146), (78, 142), (80, 147), (66, 150)], "#8a4a1e")
    for x, c in ((90, "#ff3b4f"), (93, "#3fdc7a"), (88, "#3a8aff")):
        p.oval(x, 146 - (x % 3) * 3, 4, 2, c); p.oval(x, 146 - (x % 3) * 3, 2, 1, "#ffffff")
    p.line([(90, 66), (92, 50)], "#ffffff"); p.oval(92, 58, 5, 6, "#ff5fb0")
    return p


def inception():
    p = Poster(95)
    p.sky(["#5a7a9a", "#a8c0d0", "#e8ecec"], 0, H)
    # city folded over: below upright, above upside down
    def block(x, y, w, h, up, c, d):
        yy = y - h if up else y
        p.rect(x, yy, w, h, c); p.rect(x + w - 2, yy, 2, h, d)
        for wy in range(yy + 3, yy + h - 2, 5):
            for wx in range(x + 2, x + w - 3, 4):
                p.rect(wx, wy, 2, 3, "#e8d8a0" if (wx * wy) % 7 == 0 else d)
    for x, w, h in ((-2, 14, 34), (13, 12, 46), (26, 13, 28), (62, 13, 30), (76, 12, 48), (89, 13, 36)):
        block(x, 0, w, h, False, "#7a8a9e", "#4a5a72")
    p.shade([(0, 0), (100, 0), (100, 16), (0, 16)], "#2a3a52", 6)
    for x, w, h in ((-2, 14, 46), (13, 12, 34), (26, 11, 24), (64, 12, 26), (77, 12, 38), (90, 13, 50)):
        block(x, 118, w, h, True, "#8a96a4", "#54606e")
    # the street bends up at the end like a wave
    p.poly([(36, 118), (64, 118), (58, 74), (55, 56), (55, 28), (62, 0), (38, 0), (45, 28), (45, 56), (42, 74)], "#5a6270")
    for y in list(range(4, 114, 9)):
        w = 1 + abs(y - 50) // 40; p.rect(50 - w // 2, y, w, 4, "#f4f0d8")
    for x, y, c, f in ((46, 84, "#c82a3e", 1), (53, 96, "#ffd23f", 1), (52, 20, "#ffd23f", 0), (46, 34, "#3a5a8a", 0)):
        p.rect(x, y, 4, 3, c); p.rect(x + 1, y - 1 if f else y + 3, 2, 1, INK)
    p.poly([(0, 118), (100, 118), (100, 150), (0, 150)], "#3a3034"); p.rect(0, 118, W, 2, "#8a6a4a"); p.shade([(0, 124), (100, 124), (100, 150), (0, 150)], "#2a2024", 8)
    # man in a suit in the middle of the street
    person(p, 50, 112, 24, "#17141f", la=(-.18, -.42), ra=(.18, -.42)); p.rect(54, 101, 6, 5, "#c4ccd8")
    # spinning top on the table with motion lines
    p.oval(50, 145, 13, 2, "#17101a"); p.poly([(36, 132), (64, 132), (52, 145), (48, 145)], "#a8b0c0"); p.oval(50, 131, 14, 4, "#e8ecf4"); p.shade([(52, 132), (64, 132), (52, 145)], "#5a6274", 9); p.rect(49, 120, 3, 10, "#c4ccd8"); p.oval(50, 119, 2, 2, "#ffffff"); p.oval(50, 131, 19, 6, None, "#8a92a4"); p.d.arc((24, 124, 76, 140), 20, 160, fill="#8a92a4"); sparkle(p, 44, 130, 2)
    return p


def dragon():
    p = Poster(96)
    p.sky(["#1a2a5a", "#4a5a9a", "#c88ab0", "#ffd0a8"], 0, 94); p.stars(24, 30)
    # sea stacks and a viking village
    for x, w, h in ((6, 12, 50), (88, 16, 58), (28, 6, 24)):
        p.poly([(x - w, 100), (x - w * .5, 100 - h), (x + w * .5, 102 - h), (x + w, 100)], "#4a4a72"); p.oval(x, 101 - h, w * .55, 3, "#5a9a6a")
    for x, y in ((82, 40), (92, 42)):
        p.poly([(x - 5, y), (x, y - 7), (x + 5, y)], "#8a4a34"); p.rect(x - 4, y, 8, 4, "#c89a6a"); p.dot(x, y + 2, "#ffd86a")
    p.sky(["#5a7ab0", "#2a4a7a", "#142a52"], 94, H); ripples(p, 98, 146, "#c8d8f0", 26)
    # black dragon with mismatched tail fin, rider
    k, l = "#14121f", "#3a3a5e"
    p.poly([(46, 56), (30, 34), (4, 22), (12, 36), (6, 42), (16, 48), (14, 56), (26, 58), (28, 66), (44, 68)], k); p.poly([(56, 54), (70, 30), (96, 14), (90, 30), (98, 36), (86, 44), (90, 52), (76, 56), (74, 64), (58, 66)], k)
    for a, b in (((45, 58), (8, 25)), ((45, 60), (9, 42)), ((57, 58), (92, 18)), ((57, 60), (94, 36))):
        p.line([a, b], l)
    p.poly([(43, 50), (59, 50), (62, 70), (56, 84), (47, 84), (41, 70)], k); p.line([(52, 82), (58, 96), (70, 102)], k, 4); p.poly([(68, 102), (82, 92), (84, 102), (74, 106)], k); p.poly([(68, 103), (76, 116), (84, 112), (76, 104)], "#d8302e"); p.line([(77, 108), (81, 111)], "#ffffff")
    p.oval(51, 78, 12, 10, k); p.oval(51, 84, 9, 6, "#24223a"); p.poly([(40, 74), (34, 62), (45, 69)], k); p.poly([(62, 74), (68, 62), (57, 69)], k); p.oval(45, 78, 3.4, 3.4, "#a8f04a"); p.oval(58, 78, 3.4, 3.4, "#a8f04a"); p.rect(45, 76, 1, 5, INK); p.rect(58, 76, 1, 5, INK); p.dot(48, 86, INK); p.dot(55, 86, INK)
    p.poly([(46, 56), (56, 56), (57, 66), (45, 66)], "#5a8a4a"); p.oval(51, 50, 5, 5, "#f0c09a"); p.oval(51, 46, 6, 3, "#8a4a24"); p.line([(46, 58), (41, 66)], "#5a8a4a", 2); p.line([(56, 58), (61, 66)], "#5a8a4a", 2)
    # horned helmet with a small plant, fish, wooden shield
    p.d.chord((8, 116, 38, 146), 180, 360, fill="#8a92a4"); p.rect(8, 130, 31, 5, "#c89a4a"); p.rect(22, 116, 3, 15, "#c89a4a"); p.poly([(9, 130), (0, 122), (2, 110), (12, 122)], "#fff2dc"); p.poly([(37, 130), (46, 122), (44, 110), (34, 122)], "#fff2dc")
    p.oval(80, 134, 14, 14, "#8a5a34"); p.poly([(80, 134), (80, 120), (94, 134)], "#d8a03a"); p.poly([(80, 134), (80, 148), (66, 134)], "#d8a03a"); p.oval(80, 134, 14, 14, None, "#c4ccd8"); p.oval(80, 134, 4, 4, "#c4ccd8"); p.poly([(46, 142), (56, 137), (62, 141), (66, 138), (65, 146), (61, 143), (55, 147)], "#8ad0f0"); p.dot(50, 141, INK)
    return p


def rapunzel():
    p = Poster(97)
    p.sky(["#1a1a5a", "#4a3a8a", "#a86aa8", "#f0a8a0"], 0, 100); p.stars(24, 40)
    # hundreds of floating lanterns
    for i in range(34):
        x, y = p.r.randrange(4, 98), p.r.randrange(4, 92)
        if 26 < x < 66 and y > 20:
            continue
        k = 1 + (i % 3)
        p.glow(x, y, 4 + k * 2, "#ffb84a", .6); p.rect(x - k, y - k, 2 * k, 2 * k + 1, "#ffe08a"); p.rect(x - k, y + k, 2 * k, 1, "#ff8a3a")
    # tower with the long braid
    p.poly([(36, 112), (39, 50), (55, 50), (58, 112)], "#b0a0b8"); p.shade([(48, 50), (55, 50), (58, 112), (49, 112)], "#7a6a8a", 9)
    for x, y in ((41, 62), (46, 74), (41, 88), (47, 100), (43, 106)):
        p.rect(x, y, 4, 2, "#8a7a9a")
    p.rect(33, 32, 28, 20, "#f0dcc0"); p.line([(33, 32), (47, 51)], "#8a5a4a"); p.line([(60, 32), (47, 51)], "#8a5a4a"); p.rect(33, 50, 28, 2, "#8a5a4a"); p.poly([(28, 33), (47, 6), (66, 33)], "#7a4a9a"); p.poly([(47, 6), (66, 33), (50, 33)], "#5a3278"); p.rect(41, 36, 12, 13, "#ffd86a"); p.oval(47, 41, 3, 3, "#ffd8b8"); p.rect(43, 45, 8, 4, "#b77bff"); p.oval(47, 38, 4, 2, "#ffcf4a")
    braid = [(50, 47), (57, 52), (60, 66), (57, 82), (63, 96), (60, 112), (70, 124), (62, 134), (44, 132), (30, 138), (12, 134)]
    p.line(braid, "#c8861e", 6); p.line(braid, "#ffcf4a", 4)
    for (a, b), (c, d) in zip(braid, braid[1:]):
        for t in (.2, .5, .8):
            x, y = a + (c - a) * t, b + (d - b) * t
            p.line([(x - 1, y - 1), (x + 1, y + 1)], "#fff2a0")
    for x, y, c in ((58, 60, "#ff7fd0"), (59, 76, "#9ad8ff"), (61, 92, "#ffffff"), (62, 108, "#ff7fd0"), (56, 133, "#9ad8ff"), (36, 135, "#ffffff")):
        p.oval(x, y, 2, 2, c); p.dot(x, y, "#ffe14a")
    # valley, pond, chameleon and frying pan
    p.poly([(0, 104), (18, 94), (38, 108), (60, 110), (82, 96), (100, 102), (100, 116), (0, 116)], "#2a4a5a"); p.sky(["#4a8a5a", "#2a5a44"], 112, H)
    p.line(braid[5:], "#c8861e", 6); p.line(braid[5:], "#ffcf4a", 4)
    for i in range(20):
        p.dot(p.r.randrange(W), 114 + p.r.randrange(34), ["#ffffff", "#ff9ac0", "#ffe14a"][i % 3])
    p.oval(84, 134, 9, 9, "#2a2a34"); p.oval(84, 134, 7, 7, "#4a4a5a"); p.line([(77, 140), (66, 148)], "#2a2a34", 3); p.d.arc((78, 128, 90, 140), 190, 270, fill="#c4ccd8")
    p.oval(20, 126, 6, 4, "#7ae05a"); p.oval(12, 123, 4, 4, "#7ae05a"); p.oval(11, 122, 2, 2, "#ffffff"); p.dot(10, 122, INK); p.d.arc((24, 120, 32, 129), 270, 180, fill="#7ae05a", width=2); p.line([(17, 129), (16, 132)], "#4ab03a", 2); p.line([(23, 129), (24, 132)], "#4ab03a", 2)
    return p


def intouchables():
    p = Poster(98)
    p.sky(["#4ab0f0", "#9ad8fa", "#ffe8c0"], 0, 92)
    # paraglider for two
    p.d.chord((26, 6, 96, 58), 190, 350, fill="#ff5a2e"); p.d.chord((34, 14, 88, 60), 185, 355, fill="#7ac8f6")
    for a, b, c in (((28, 25), (38, 13), "#ffe14a"), ((52, 7), (64, 7), "#ffe14a"), ((82, 13), (94, 25), "#ffe14a")):
        p.line([a, b], c, 4)
    for x in (32, 48, 74, 91):
        p.line([(x, 22 if x in (32, 91) else 13), (61, 52)], "#4a5a7a")
    p.poly([(56, 52), (66, 52), (68, 60), (56, 62)], "#2a3a6a"); p.oval(58, 49, 3, 3, "#ffffff"); p.oval(64, 47, 3, 3, "#ffe14a"); p.line([(57, 61), (50, 66)], "#2a3a6a", 2); p.line([(63, 61), (58, 68)], "#2a3a6a", 2)
    p.poly([(0, 92), (0, 70), (14, 60), (26, 74), (40, 66), (60, 82), (84, 68), (100, 76), (100, 92)], "#8ab0d0"); p.poly([(14, 60), (21, 68), (8, 66)], "#ffffff"); p.poly([(84, 68), (92, 73), (78, 73)], "#ffffff")
    # Paris street
    p.rect(0, 88, W, 8, "#c8b8a0"); p.line([(8, 88), (12, 66), (14, 52)], "#5a5a7a", 1); p.line([(20, 88), (16, 66), (14, 52)], "#5a5a7a", 1); p.rect(10, 74, 9, 1, "#5a5a7a")
    p.sky(["#6a6a7e", "#3e3e52"], 96, H)
    for x in range(-4, 100, 20):
        p.rect(x, 146, 12, 2, "#f4f0e0")
    # wheelchair racing with a dancing pusher
    p.oval(58, 122, 13, 13, None, INK, 3); p.oval(58, 122, 3, 3, "#c4ccd8")
    for a in range(0, 180, 30):
        p.line([(58 - 11 * cos(a * pi / 180), 122 - 11 * sin(a * pi / 180)), (58 + 11 * cos(a * pi / 180), 122 + 11 * sin(a * pi / 180))], "#c4ccd8")
    p.oval(82, 131, 4, 4, None, INK, 2); p.line([(50, 98), (54, 116), (76, 116), (84, 128), (92, 128)], "#2a2a3a", 3); p.line([(50, 98), (42, 96)], "#2a2a3a", 2)
    p.poly([(53, 92), (65, 92), (68, 112), (55, 114)], "#4a5a7a"); p.line([(62, 111), (78, 112), (84, 126)], "#3a3040", 6); p.oval(60, 84, 5, 6, "#f0c8a8"); p.oval(59, 79, 5, 3, "#8a8290"); p.poly([(54, 90), (66, 90), (66, 94), (55, 95)], "#d8302e"); p.poly([(54, 92), (44, 88), (40, 91), (54, 95)], "#d8302e"); p.line([(62, 97), (72, 106)], "#4a5a7a", 4); p.rect(62, 86, 3, 1, "#a84a3a")
    s = "#6a4030"
    p.line([(28, 114), (18, 126), (8, 122)], "#3a4a6a", 6); p.line([(30, 114), (38, 128), (32, 142)], "#3a4a6a", 6); p.poly([(20, 88), (36, 86), (36, 114), (24, 116)], "#ffd23f"); p.oval(30, 78, 5, 7, s); p.oval(30, 73, 5, 3, INK); p.line([(34, 90), (44, 97)], "#ffd23f", 5); p.line([(22, 90), (12, 80), (14, 68)], "#ffd23f", 5); p.oval(14, 66, 2, 2, s); p.oval(44, 97, 2, 2, s); p.rect(32, 80, 4, 2, "#ffffff"); p.poly([(4, 119), (10, 119), (9, 126), (3, 125)], "#ffffff"); p.poly([(28, 141), (38, 141), (40, 146), (28, 146)], "#ffffff")
    for y in (104, 116, 132):
        p.line([(0, y), (8, y)], "#e8e8f8")
    p.oval(20, 58, 2, 1.6, "#ffffff"); p.line([(22, 58), (22, 50), (26, 52)], "#ffffff"); p.line([(88, 104), (96, 100)], "#ffffff"); p.oval(88, 105, 2, 1.6, "#ffffff"); p.oval(96, 101, 2, 1.6, "#ffffff"); p.line([(90, 105), (90, 96), (98, 93), (98, 101)], "#ffffff")
    return p


def hobbit():
    p = Poster(99)
    p.sky(["#4a9ae0", "#a8dcf4", "#fff2c8"], 0, 60)
    # lonely mountain far away, eagles
    p.poly([(56, 56), (74, 14), (80, 20), (96, 56)], "#8a94b4"); p.poly([(74, 14), (80, 20), (84, 30), (76, 26), (70, 30), (68, 27)], "#ffffff"); p.poly([(76, 26), (80, 20), (96, 56), (80, 56)], "#6a7498")
    for x, y in ((24, 14), (34, 20), (18, 24)):
        p.line([(x - 5, y - 2), (x, y + 1), (x + 5, y - 2)], "#6a4a34", 1)
    # green hill with the round door
    p.oval(46, 104, 62, 56, "#5ab04a"); p.oval(40, 98, 50, 46, "#7ac85a"); p.rect(0, 118, W, 32, "#4a963e")
    for _ in range(60):
        x, y = p.r.randrange(W), 62 + p.r.randrange(80); p.dot(x, y, p.r.choice(["#ffffff", "#ffe14a", "#ff9ac0", "#3a8a3a"]))
    p.oval(44, 92, 30, 30, "#a8683e"); p.oval(44, 92, 27, 27, "#e0b070"); p.oval(44, 92, 23, 23, "#1f7a3e"); 
    for x in range(26, 64, 6):
        h = (23 ** 2 - (x - 44) ** 2) ** .5
        p.line([(x, 92 - h + 1), (x, 92 + h - 1)], "#155a2c")
    
    p.oval(44, 92, 3, 3, "#c8861e"); p.oval(43, 91, 2, 2, "#ffe07a"); p.line([(55, 101), (58, 97), (55, 98)], "#9af0ff"); p.line([(56, 103), (56, 96)], "#9af0ff")
    for x in (6, 84):
        p.oval(x, 92, 7, 7, "#a8683e"); p.oval(x, 92, 5, 5, "#ffe08a"); p.line([(x - 5, 92), (x + 5, 92)], "#a8683e"); p.line([(x, 87), (x, 97)], "#a8683e")
    p.rect(68, 54, 5, 12, "#c87a5a")
    for i in range(3):
        p.oval(72 + i * 3, 49 - i * 6, 2 + i, 2 + i, "#ffffff")
    p.poly([(34, 120), (56, 120), (72, 150), (22, 150)], "#e8cc98"); p.shade([(34, 120), (56, 120), (72, 150), (22, 150)], "#c8a468", 5)
    # queue of dwarves in coloured hoods, wizard's shadow
    for i, (x, c, b) in enumerate([(8, "#3a7ac8", "#e8e0d0"), (18, "#c83a3e", "#8a4a24"), (28, "#8a4ac0", "#5a3424"), (72, "#ffd23f", "#c8702e"), (82, "#3fae8a", INK), (92, "#ff8a3a", "#e8e0d0")]):
        y = 144 - (i % 2) * 5
        p.poly([(x - 6, y), (x - 5, y - 13), (x + 5, y - 13), (x + 6, y)], c); p.oval(x, y - 16, 4.4, 5, c); p.poly([(x - 4, y - 18), (x + 4, y - 18), (x + 3, y - 26)], c); p.oval(x, y - 15, 3, 3, "#f0c09a"); p.poly([(x - 3, y - 14), (x + 3, y - 14), (x, y - 4)], b); p.dot(x - 1, y - 16, INK); p.dot(x + 1, y - 16, INK); p.rect(x - 6, y - 5, 12, 1, INK)
    # map with a small red dragon
    p.poly([(36, 132), (62, 130), (64, 146), (38, 149)], "#fff0c0"); p.poly([(54, 145), (57, 136), (60, 144)], "#8a7a6a"); p.line([(42, 136), (47, 133), (52, 137), (48, 140)], "#e0302e", 2); p.line([(41, 145), (52, 142)], "#a88a5a"); p.dot(41, 135, "#e0302e")
    return p


def life_of_pi():
    p = Poster(100)
    p.sky(["#0a1040", "#1f2a7a", "#5a4aa8", "#c87ab0"], 0, 76); p.stars(90, 72)
    for x, y in ((20, 14), (74, 20), (48, 32), (88, 48), (10, 46)):
        sparkle(p, x, y, 2)
    # glowing whale leaping
    p.poly([(56, 76), (60, 52), (70, 34), (84, 26), (94, 30), (92, 42), (82, 56), (74, 76)], "#2a5ab8"); p.poly([(56, 76), (60, 52), (70, 34), (78, 30), (72, 48), (66, 76)], "#8ae8ff"); p.poly([(78, 56), (94, 60), (86, 64), (76, 62)], "#1f4a9a"); p.dot(84, 36, "#ffffff")
    for i in range(5):
        p.line([(62 + i * 2, 74), (68 + i * 2, 44 - i)], "#4ab8e8")
    for i in range(30):
        p.dot(60 + p.r.randrange(36), 66 + p.r.randrange(12), "#d8ffff")
    p.sky(["#5a5ab8", "#1f6ab0", "#0f4a8a", "#0a2a5a"], 76, H); p.glow(50, 122, 60, "#3fe0d8", .5, .5)
    # lifeboat with canvas, tiger and boy at the ends
    p.poly([(4, 98), (12, 100), (84, 100), (94, 96), (84, 120), (16, 120)], "#ffffff"); p.poly([(10, 110), (90, 108), (84, 120), (16, 120)], "#c8d0e8"); p.line([(4, 98), (12, 100), (84, 100), (94, 96)], "#ff8a3a", 2); p.poly([(44, 100), (84, 100), (88, 97), (76, 94), (50, 96)], "#ff8a3a")
    t = "#ff9a2e"
    p.oval(34, 95, 14, 8, t); p.oval(18, 87, 9, 9, t); p.oval(17, 91, 5, 4, "#fff6e8"); p.oval(12, 79, 3, 3, t); p.oval(24, 79, 3, 3, t); p.dot(14, 86, "#fff6a0"); p.dot(21, 86, "#fff6a0"); p.poly([(15, 89), (19, 89), (17, 91)], "#ff7a8a"); p.line([(18, 78), (18, 82)], INK, 2); p.line([(10, 86), (12, 87)], INK); p.line([(25, 86), (23, 87)], INK); p.line([(47, 94), (52, 86), (48, 80)], t, 2)
    for x in (27, 32, 37, 42):
        p.line([(x, 88), (x + 1, 97)], INK, 2)
    p.rect(20, 95, 6, 6, t)
    person(p, 76, 97, 24, "#8a5030", la=(-.35, -.7), ra=(.2, -.5), w=3, head="#8a5030"); p.oval(76, 74, 3, 2, INK); p.rect(73, 84, 7, 5, "#fff6e8"); p.line([(62, 72), (72, 88)], "#c89a5a", 1)
    # mirror of the stars, jellyfish and fish below
    for x, y, r in ((18, 134, 5), (46, 142, 6), (78, 132, 5), (92, 144, 4)):
        p.glow(x, y, r * 2, "#8affea", .7); p.d.chord((x - r, y - r, x + r, y + r), 180, 360, fill="#d8fff4")
        for q in (-3, 0, 3):
            p.line([(x + q, y), (x + q + 1, y + 6)], "#5ae8d8")
    for x, y in ((32, 128), (62, 130), (56, 146), (30, 146)):
        p.poly([(x, y), (x + 5, y - 2), (x + 8, y), (x + 11, y - 2), (x + 11, y + 2), (x + 8, y), (x + 5, y + 2)], "#ffb84a")
    p.r.seed(9)
    for _ in range(40):
        p.dot(p.r.randrange(W), 122 + p.r.randrange(28), "#a8fff0")
    return p


PACK = [("pirates-of-the-caribbean", caribbean), ("school-of-rock", school_of_rock), ("charlie-and-the-chocolate-factory", charlie), ("madagascar", madagascar), ("the-devil-wears-prada", prada), ("night-at-the-museum", museum_night),
        ("cars", cars), ("ratatouille", ratatouille), ("wall-e", wall_e), ("kung-fu-panda", kung_fu_panda), ("mamma-mia", mamma_mia), ("avatar", avatar),
        ("up", up), ("the-hangover", hangover), ("inception", inception), ("how-to-train-your-dragon", dragon), ("tangled", rapunzel), ("the-intouchables", intouchables), ("the-hobbit", hobbit), ("life-of-pi", life_of_pi)]
