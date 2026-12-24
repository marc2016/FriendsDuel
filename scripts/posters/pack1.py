"""The 1960s and 1970s, and the first of the 1980s."""
from math import cos, sin, pi
from kit import Poster, W, H
from props import *


def jungle_book():
    p = Poster(21)
    p.sky(["#0f3a3a", "#1f6a4a", "#5aa84a", "#c8dc6a"], 0, 110)
    p.glow(50, 74, 34, "#f4f0a0", .8)
    for x in (10, 88):
        p.rect(x - 7, 0, 14, 150, "#2a2a22"); p.shade([(x, 0), (x + 7, 0), (x + 7, 150), (x, 150)], "#15201a", 8)
    p.rect(0, 112, W, 38, "#12382c"); p.oval(50, 114, 42, 7, "#2a6a3c")
    # bear and boy walk away into the light
    p.oval(42, 92, 14, 18, "#3a4a5e"); p.oval(42, 71, 9, 8, "#3a4a5e"); p.oval(35, 65, 3, 3, "#3a4a5e"); p.oval(49, 65, 3, 3, "#3a4a5e")
    p.rect(31, 104, 8, 11, "#2c394a"); p.rect(45, 104, 8, 11, "#2c394a"); p.oval(42, 104, 3, 3, "#53667e")
    person(p, 65, 115, 30, "#9a5a34", la=(-.4, -.5), ra=(.2, -.4), head="#1a1420"); p.rect(61, 98, 8, 5, "#e03a3a")
    # hypnotic snake hanging down
    body = [(100, 14), (78, 22), (56, 15), (34, 22), (22, 34), (30, 44), (42, 40)]
    p.line(body, "#4a3a1c", 11); p.line(body, "#c89a3a", 8); p.line([(x, y + 2) for x, y in body], "#e8c86a", 3)
    for x, y in ((90, 17), (78, 20), (66, 17), (54, 14), (43, 18), (33, 23), (24, 33)):
        p.oval(x, y, 2, 2, "#7a4a22")
    p.oval(46, 40, 9, 7, "#c89a3a"); p.oval(49, 44, 7, 3, "#e8c86a")
    for x in (43, 52):
        p.oval(x, 36, 5, 5, "#fff6a0"); p.oval(x, 36, 3, 3, "#ff5fb0"); p.oval(x, 36, 2, 2, "#3fe0e8"); p.dot(x, 36, INK)
    p.line([(54, 45), (60, 48), (63, 46)], "#ff3b4f"); p.line([(60, 48), (63, 50)], "#ff3b4f")
    for x, h, s in ((0, 30, 1), (14, 22, 1), (26, 16, 1), (100, 34, -1), (86, 24, -1), (74, 15, -1)):
        for a in (0, 5, 10):
            p.line([(x, 150), (x + s * a, 150 - h + a), (x + s * (a * 2 + 4), 150 - h + a * 2)], ["#1f8a4a", "#0c5a34", "#3fae54"][a // 5], 3)
    p.poly([(44, 142), (52, 136), (62, 137), (56, 143), (48, 146)], "#ffd23f"); p.line([(46, 143), (54, 139), (61, 138)], "#c8901e")
    return p


def mary_poppins():
    p = Poster(22)
    p.sky(["#2a3a6e", "#5a6ea8", "#c88aa0", "#ffc48a"], 0, 112)
    for x, y, r in ((14, 30, 13), (84, 20, 15), (74, 74, 12), (18, 80, 10)):
        cloud(p, x, y, r, "#f4dce0", "#b89ac0")
    # clock tower and dome far away
    p.rect(8, 72, 9, 42, "#4a4a7a"); p.poly([(7, 72), (12, 58), (18, 72)], "#34345e"); p.oval(12, 77, 3, 3, "#ffe9a0")
    p.oval(82, 96, 11, 12, "#4a4a7a"); p.rect(71, 96, 23, 18, "#4a4a7a"); p.line([(82, 84), (82, 78)], "#34345e")
    # roofs with chimneys
    for x, y, c in ((0, 116, "#4a2f4a"), (34, 122, "#3a2440"), (68, 116, "#4a2f4a")):
        p.poly([(x - 4, 150), (x - 4, y + 8), (x + 14, y - 4), (x + 34, y + 8), (x + 34, 150)], c)
        p.line([(x - 4, y + 8), (x + 14, y - 4), (x + 34, y + 8)], "#8a5a78")
    for x, y in ((6, 104), (44, 110), (78, 102)):
        p.rect(x, y, 13, 24, "#8a4a44"); p.rect(x - 1, y, 15, 3, "#b86a58")
        for q in (1, 5, 9):
            p.rect(x + q, y - 5, 3, 5, "#d08a5a")
        for i in range(4):
            p.oval(x + 6 + i * 2, y - 9 - i * 5, 2 + i, 2 + i // 2, "#8a7a9a")
    p.rect(60, 124, 6, 7, "#ffd86a"); p.rect(22, 130, 6, 7, "#ffd86a")
    # flying nanny
    ink = "#17142e"
    p.d.chord((34, 14, 74, 50), 180, 360, fill=ink)
    for x in (34, 44, 54, 64):
        p.d.chord((x, 28, x + 10, 36), 180, 360, fill="#9a86a8")
    p.line([(54, 12), (54, 60)], "#d8a050"); p.d.arc((49, 56, 54, 63), 0, 180, fill="#d8a050", width=1)
    p.poly([(44, 64), (54, 64), (57, 78), (64, 96), (36, 99), (42, 78)], ink)
    p.line([(50, 66), (55, 57)], ink, 4); p.line([(45, 67), (36, 78)], ink, 4)
    p.oval(48, 58, 4, 5, "#e8b890"); p.rect(43, 52, 11, 3, ink); p.rect(45, 48, 7, 4, ink); p.oval(52, 48, 2, 2, "#ff5a6e"); p.dot(46, 47, "#ffffff")
    p.poly([(44, 63), (54, 63), (59, 69), (52, 66), (46, 68), (39, 70)], "#ff5a6e")
    p.line([(45, 98), (43, 105)], ink, 2); p.line([(53, 97), (55, 104)], ink, 2); p.line([(43, 105), (39, 106)], ink, 2); p.line([(55, 104), (59, 105)], ink, 2)
    p.poly([(26, 80), (44, 80), (46, 94), (24, 94)], "#b0503e"); p.line([(30, 80), (35, 75), (40, 80)], "#d8a050"); p.rect(26, 84, 19, 2, "#ffc46a"); p.rect(28, 88, 3, 3, "#3fae8a"); p.rect(38, 88, 3, 3, "#3fae8a")
    return p


def tiffany():
    p = Poster(23)
    p.sky(["#8adcd4", "#c4f0e4"], 0, H)
    p.rect(0, 0, W, 20, "#d8cfc0"); p.rect(0, 18, W, 3, "#a89a88"); p.rect(0, 0, 8, 122, "#d8cfc0"); p.rect(92, 0, 8, 122, "#d8cfc0"); p.rect(8, 21, 2, 100, "#8a7e70"); p.rect(90, 21, 2, 100, "#8a7e70")
    p.poly([(10, 30), (40, 21), (54, 21), (10, 36)], "#e8fffa"); p.poly([(10, 54), (90, 26), (90, 40), (10, 70)], "#d8fbf2")
    # velvet bust with pearls and tiara
    p.poly([(38, 34), (62, 34), (62, 58), (76, 74), (80, 100), (20, 100), (24, 74), (38, 58)], "#241c38"); p.shade([(56, 34), (62, 34), (62, 58), (76, 74), (80, 100), (58, 100)], "#120d20", 9)
    for r, y0 in ((13, 52), (17, 56), (22, 60)):
        for a in range(0, 181, 14 - r // 3):
            x, y = 50 + r * cos(a * pi / 180), y0 + r * .8 * sin(a * pi / 180)
            p.oval(x, y, 1.6, 1.6, "#fff8ec"); p.dot(round(x + 1), round(y + 1), "#c8bcc8")
    p.poly([(46, 74), (54, 74), (56, 78), (50, 85), (44, 78)], "#8ff0ff"); p.line([(46, 77), (50, 84), (54, 77)], "#ffffff"); sparkle(p, 56, 73, 3)
    p.line([(36, 32), (40, 24), (44, 29), (50, 18), (56, 29), (60, 24), (64, 32)], "#fff2b0", 2)
    for x, y in ((40, 23), (50, 17), (60, 23)):
        p.oval(x, y, 1, 1, "#9ae8ff")
    p.rect(8, 100, 84, 4, "#f4ece0"); p.rect(0, 104, W, 18, "#c4b8a8"); p.rect(0, 122, W, 28, "#5a4e5e"); p.rect(0, 122, W, 2, "#8a7a8a")
    # breakfast in front of the window
    p.poly([(16, 116), (30, 116), (28, 140), (18, 140)], "#ffffff"); p.rect(15, 113, 16, 4, "#e8e0f0"); p.rect(17, 124, 12, 8, "#5ac4c0")
    for i in range(3):
        p.line([(20 + i * 4, 110), (22 + i * 4, 106), (20 + i * 4, 102)], "#ffffff")
    p.poly([(38, 138), (40, 126), (50, 120), (62, 121), (70, 129), (72, 139), (64, 133), (55, 130), (46, 132)], "#d8903a")
    p.line([(41, 134), (45, 126), (54, 122), (64, 124), (69, 131)], "#ffcf7a", 2)
    for x, y, a, b in ((46, 123, 49, 131), (54, 120, 55, 130), (62, 121, 60, 131)):
        p.line([(x, y), (a, b)], "#9a5a1e")
    p.poly([(36, 138), (74, 138), (78, 143), (32, 143)], "#fff2dc")
    feline(p, 86, 146, 1, "#e08a3a"); p.line([(82, 134), (90, 134)], "#a8561e"); p.line([(82, 139), (90, 139)], "#a8561e")
    return p


def space_odyssey():
    p = Poster(24)
    p.rect(0, 0, W, H, "#05050f"); p.stars(90, 120)
    p.glow(50, 26, 40, "#2a3a6a", .8); p.glow(50, 26, 22, "#ffcf6a", .9)
    p.oval(50, 26, 9, 9, "#fff6d8")
    p.d.chord((-20, 30, 120, 170), 180, 360, fill="#8a92a8"); p.d.chord((-20, 34, 120, 174), 180, 360, fill="#5c6480")
    p.d.chord((-26, 45, 126, 190), 180, 360, fill="#2c3350")
    for x, y, r in ((20, 60, 5), (76, 54, 4), (84, 74, 6), (12, 82, 4)):
        p.oval(x, y, r, r * .5, "#474f6c"); p.d.arc((x - r, y - r * .5, x + r, y + r * .5), 180, 360, fill="#a8b0c8")
    # monolith
    p.poly([(36, 40), (60, 40), (60, 118), (36, 118)], "#0a0a12"); p.poly([(60, 40), (65, 44), (65, 116), (60, 118)], "#1c1e30"); p.line([(36, 40), (60, 40), (65, 44)], "#c8d0f0"); p.line([(36, 40), (36, 118)], "#4a5478")
    p.shade([(36, 118), (65, 116), (90, 150), (30, 150)], "#05050f", 9)
    for x, h in ((22, 16), (76, 17), (84, 15)):
        person(p, x, 124, h, "#e8ecf8", w=3); p.oval(x, 124 - h * .9, 3, 3, "#ffffff"); p.oval(x, 124 - h * .9, 1.5, 1.2, "#e08a2e")
    # red eye of the computer
    p.oval(50, 78, 9, 9, "#c4ccd8"); p.oval(50, 78, 8, 8, "#100608"); p.oval(50, 78, 5, 5, "#8a0f18"); p.oval(50, 78, 3, 3, "#ff3b2e"); p.oval(50, 78, 1, 1, "#ffe98a"); p.dot(46, 73, "#ffffff")
    # a bone turning in space
    p.line([(9, 24), (24, 12)], "#f0e4c8", 3)
    for x, y in ((8, 22), (10, 26), (23, 10), (26, 13)):
        p.oval(x, y, 2, 2, "#f0e4c8")
    p.oval(82, 18, 12, 4, None, "#e8ecf8", 2); p.oval(84, 24, 12, 4, None, "#a8b0c8", 2); p.line([(82, 18), (84, 24)], "#e8ecf8", 3); p.line([(71, 19), (93, 17)], "#e8ecf8"); p.line([(73, 25), (95, 23)], "#a8b0c8")
    return p


def once_upon_west():
    p = Poster(25)
    p.sky(["#d85a2a", "#f08a3a", "#ffc45a", "#ffe6a0"], 0, 92)
    p.oval(50, 58, 21, 21, "#fff2c0"); p.glow(50, 58, 34, "#fff2c0", .5)
    for pts in ([(0, 92), (0, 60), (16, 58), (18, 74), (26, 92)], [(70, 92), (76, 70), (78, 54), (94, 54), (96, 68), (100, 72), (100, 92)]):
        p.poly(pts, "#a8442a")
    p.rect(76, 54, 20, 3, "#d8703a"); p.rect(0, 58, 16, 3, "#d8703a")
    p.sky(["#c8702e", "#8a4424", "#5a2a1e"], 90, H)
    # rails to the horizon with a steam train
    for y in range(96, 150, 7):
        q = (y - 88) * .55; p.rect(round(50 - q), y, round(2 * q), 2 + (y - 90) // 20, "#3a1c18")
    p.line([(48, 90), (22, 150)], "#e8d0b0", 2); p.line([(52, 90), (78, 150)], "#e8d0b0", 2)
    p.oval(50, 81, 7, 8, "#1c1016"); p.rect(43, 82, 15, 8, "#1c1016"); p.rect(48, 68, 5, 7, "#1c1016"); p.oval(50, 80, 2, 2, "#ffe98a"); p.poly([(42, 90), (58, 90), (50, 94)], "#1c1016")
    for i in range(6):
        p.oval(53 + i * 5, 63 - i * 6, 4 + i, 3 + i * .7, "#f4e0c8" if i % 2 else "#e0c0a0")
    # duel: two men in long coats
    ink = "#1a0e14"
    for x, h, s in ((18, 62, 1), (84, 46, -1)):
        y = 142 if s > 0 else 122
        person(p, x, y, h, ink, la=(-.2, -.4), ra=(.2, -.4), ll=(-.12, 0), rl=(.12, 0))
        p.poly([(x - h * .13, y - h * .8), (x + h * .13, y - h * .8), (x + h * .2, y - h * .18), (x + h * .04, y - h * .3), (x - h * .04, y - h * .3), (x - h * .2, y - h * .18)], ink)
        p.oval(x, y - h * .96, h * .17, h * .03, ink); p.rect(round(x - h * .08), round(y - h * 1.05), round(h * .17), round(h * .09), ink)
        p.line([(x + s * h * .13, y - h * .78), (x + s * h * .19, y - h * .25)], "#d8602a")
    # harmonica
    p.poly([(38, 118), (64, 112), (66, 122), (40, 128)], "#e8ecf0"); p.poly([(39, 122), (65, 116), (66, 119), (40, 125)], "#6a3a2a")
    for i in range(6):
        p.rect(42 + i * 4, 122 - i, 2, 2, INK)
    p.line([(38, 118), (64, 112)], "#ffffff"); p.line([(38, 122), (30, 112), (27, 100)], ink)
    return p


def dalmatians():
    p = Poster(26)
    p.sky(["#c43a5a", "#e8566a", "#ff8a7a"], 0, H)
    for x in range(0, 100, 20):
        p.poly([(x, 0), (x + 10, 0), (x + 10, 104), (x, 104)], "#d8485f")
    p.rect(0, 104, W, 46, "#7a3a4a"); p.rect(0, 102, W, 3, "#ffd8a0")
    for y in range(110, 150, 8):
        p.line([(0, y), (W, y)], "#5a2a3a")

    def dog(x, y, k, seed, ear=INK, collar="#3fa8e8"):
        p.r.seed(seed); wh, sh = "#ffffff", "#c8cce0"
        p.oval(x, y - 9 * k, 8 * k, 11 * k, wh); p.oval(x + 5 * k, y - 4 * k, 5 * k, 5 * k, sh); p.oval(x + 4 * k, y - 5 * k, 5 * k, 5 * k, wh)
        p.rect(round(x - 6 * k), round(y - 8 * k), max(2, round(3 * k)), round(8 * k), wh); p.rect(round(x), round(y - 8 * k), max(2, round(3 * k)), round(8 * k), wh); p.line([(x + 9 * k, y - 2 * k), (x + 15 * k, y - 6 * k), (x + 16 * k, y - 11 * k)], wh, max(1, round(1.6 * k)))
        p.rect(round(x - 5 * k), round(y - 19 * k), round(10 * k), max(1, round(2 * k)), collar)
        p.oval(x, y - 25 * k, 7 * k, 7 * k, wh); p.oval(x, y - 22 * k, 5 * k, 4 * k, wh)
        p.oval(x - 7 * k, y - 25 * k, 2.5 * k, 6 * k, ear); p.oval(x + 7 * k, y - 25 * k, 2.5 * k, 6 * k, ear if seed % 2 else sh)
        p.oval(x, y - 22 * k, 2 * k, 1.3 * k, INK); p.line([(x, y - 21 * k), (x, y - 19.5 * k)], INK)
        for s in (-1, 1):
            p.oval(x + s * 3 * k, y - 27 * k, 1 * k, 1.4 * k, INK)
        for _ in range(9):
            a, r = p.r.random() * 6.3, p.r.random()
            p.oval(x + 6 * k * r * cos(a), y - 9 * k + 8 * k * r * sin(a), .9 * k, .9 * k, INK)
        p.oval(x + 1 * k, y - 30.5 * k, 1 * k, .8 * k, INK)
    dog(28, 104, 1.5, 3); dog(68, 102, 1.4, 8, collar="#ff3b4f")
    for i, (x, y) in enumerate([(12, 122), (35, 124), (58, 122), (82, 124), (22, 146), (48, 147), (74, 146), (94, 142)]):
        dog(x, y, .72, 20 + i, collar=["#ff3b4f", "#3fa8e8", "#ffe14a"][i % 3])
    # shadow of a lady with a long cigarette holder on the wall: no face
    ink = "#8a1f3e"
    p.oval(50, 24, 8, 9, ink); p.oval(42, 20, 7, 11, ink); p.oval(59, 20, 7, 11, "#c02c4c"); p.poly([(46, 32), (54, 32), (78, 52), (72, 60), (28, 60), (22, 52)], ink)
    for x in range(24, 78, 5):
        p.oval(x, 49 + abs(50 - x) // 9, 5, 5, ink)
    p.line([(64, 46), (80, 34), (78, 28)], ink, 3); p.line([(78, 28), (90, 20)], ink); p.dot(91, 19, "#ffd23f"); p.line([(91, 17), (93, 12), (90, 7)], "#ffb0a0")
    return p


def goldfinger():
    p = Poster(27)
    p.rect(0, 0, W, H, "#120c08"); p.glow(50, 60, 74, "#5a3a10", .9); p.glow(50, 60, 44, "#c8861e", .7)
    # vault door
    p.oval(50, 48, 42, 42, "#4a5060"); p.oval(50, 48, 40, 40, "#8a92a4"); p.oval(50, 48, 34, 34, "#2a2e3c"); p.oval(50, 48, 31, 31, "#ffcf4a"); p.oval(50, 48, 29, 29, "#c8861e")
    for a in range(0, 360, 30):
        p.oval(50 + 37 * cos(a * pi / 180), 48 + 37 * sin(a * pi / 180), 2, 2, "#e8ecf4")
    p.glow(50, 48, 27, "#ffe98a", .9)
    # agent with bow tie: silhouette without a face
    p.poly([(34, 104), (36, 62), (46, 55), (54, 55), (64, 62), (66, 104)], INK); p.oval(50, 45, 7, 9, INK); p.poly([(46, 56), (54, 56), (50, 72)], "#ffffff"); p.poly([(46, 57), (54, 61), (54, 57), (46, 61)], "#a01828"); p.line([(36, 62), (30, 84), (40, 92)], INK, 6)
    # stack of bars
    def bar(x, y, w=24):
        p.poly([(x, y + 9), (x + 3, y), (x + w - 3, y), (x + w, y + 9)], "#e8a01e"); p.poly([(x + 3, y), (x + 7, y - 4), (x + w + 1, y - 4), (x + w - 3, y)], "#fff0a0"); p.poly([(x + w - 3, y), (x + w + 1, y - 4), (x + w + 4, y + 5), (x + w, y + 9)], "#9a5c10"); p.rect(x + 7, y + 3, w - 14, 3, "#ffcf4a")
    for y, xs in ((139, (-6, 20, 46, 72)), (126, (6, 32, 58)), (113, (18, 44))):
        for x in xs:
            bar(x, y)
    # white cat on the gold and a bowler hat
    p.oval(78, 110, 11, 7, "#ffffff"); p.oval(68, 103, 6, 5, "#ffffff"); p.poly([(63, 102), (62, 95), (67, 99)], "#ffffff"); p.poly([(73, 101), (74, 95), (69, 99)], "#ffffff"); p.oval(66, 103, 1, 1, "#3fae8a"); p.oval(71, 103, 1, 1, "#3fae8a"); p.dot(68, 105, "#ff8aa0"); p.line([(88, 110), (95, 104), (93, 98)], "#ffffff", 3); p.shade([(70, 112), (90, 112), (86, 118), (72, 118)], "#c4bcc8", 8); p.rect(63, 107, 11, 2, "#ff5a6e")
    p.oval(24, 106, 11, 2, "#2a2430"); p.d.chord((16, 95, 32, 113), 180, 360, fill="#2a2430"); p.rect(16, 102, 17, 2, "#6a5a70")
    return p


def star_wars():
    p = Poster(28)
    p.sky(["#1a1440", "#5a2a6e", "#d8584a", "#ffa84a", "#ffe08a"], 0, 100)
    p.stars(36, 36)
    # grey battle moon
    p.oval(24, 24, 15, 15, "#7a8096"); p.shade([(24, 8), (40, 24), (24, 40), (30, 24)], "#4a5068", 9); p.line([(9, 25), (39, 25)], "#3a4058", 2); p.oval(19, 17, 4, 4, "#5a6078"); p.oval(19, 17, 2, 2, "#a8b0c8")
    # two suns
    p.oval(66, 74, 11, 11, "#fff2c0"); p.oval(46, 84, 7, 7, "#ff7a4a")
    # small ships
    for x, y, k in ((62, 22, 2), (80, 34, 1), (78, 12, 1)):
        p.line([(x - 5 * k, y + 3 * k), (x + 5 * k, y - 3 * k)], "#e8ecf4", k); p.line([(x - 5 * k, y - 1 * k), (x + 5 * k, y + 1 * k)], "#c4ccd8", k); p.line([(x, y), (x - 6 * k, y + 5 * k)], "#ffffff", k); p.dot(x + 5 * k, y - 3 * k, "#ff5a4a"); p.dot(x + 5 * k, y + k, "#ff5a4a")
    p.line([(54, 30), (44, 38)], "#5cf07a"); p.line([(42, 40), (38, 43)], "#5cf07a")
    # dunes, hut, boy looking at the suns
    p.poly([(0, 104), (22, 96), (50, 100), (76, 94), (100, 100), (100, 150), (0, 150)], "#d8924a"); p.poly([(0, 118), (30, 106), (64, 112), (100, 104), (100, 150), (0, 150)], "#b86a34"); p.shade([(0, 124), (40, 114), (100, 118), (100, 150), (0, 150)], "#8a4a2a", 7)
    p.d.chord((70, 88, 96, 116), 180, 360, fill="#f0d8a8"); p.d.chord((82, 88, 96, 116), 270, 360, fill="#c89a6a"); p.rect(79, 95, 6, 8, "#4a2a2a")
    person(p, 38, 112, 22, "#2a1628", la=(-.14, -.45), ra=(.14, -.45)); p.poly([(34, 95), (42, 95), (45, 104), (31, 104)], "#2a1628")
    # round and tall robots
    p.rect(12, 108, 9, 10, "#e8ecf4"); p.d.chord((12, 102, 20, 114), 180, 360, fill="#8ab4e8"); p.rect(14, 111, 5, 2, "#3a6ac0"); p.rect(11, 110, 1, 10, "#a8b0c8"); p.rect(21, 110, 1, 10, "#a8b0c8"); p.dot(16, 105, "#ff3b4f")
    person(p, 25, 120, 19, "#e8b03a")
    # crossed blades of light
    for a, b, c, l in (((26, 144), (74, 124), "#ff3b4f", "#ffd8d8"), ((74, 144), (26, 124), "#3a9aff", "#d8f0ff")):
        p.line([a, b], c, 5); p.line([a, b], l, 2)
    p.line([(18, 147), (27, 143)], "#5a6078", 5); p.line([(82, 147), (73, 143)], "#c4ccd8", 5); p.glow(50, 134, 12, "#ffffff", .8)
    return p


def rocky():
    p = Poster(29)
    p.sky(["#3a4a7a", "#8a7aa0", "#f0a08a", "#ffd8a0"], 0, 96)
    skyline(p, 84, "#7a6a94", None, 8, 30)
    p.rect(62, 40, 6, 44, "#6a5a88"); p.poly([(62, 40), (65, 30), (68, 40)], "#6a5a88")
    # wide steps in perspective
    n = 13
    for i in range(n):
        y = 82 + i * i * .28 + i * 2.1; h = 6 + i
        hw = 30 + i * 5
        p.rect(round(50 - hw), round(y), 2 * hw, round(h), "#e8d8c0"); p.rect(round(50 - hw), round(y), 2 * hw, 1 + i // 5, "#fff6e4"); p.rect(round(50 - hw), round(y + h * .55), 2 * hw, round(h * .5), "#b89a88")
    # boxer from behind, both fists up
    g = "#8a8e9c"; d = "#5e6272"
    p.poly([(38, 82), (62, 82), (60, 104), (40, 104)], d); p.poly([(40, 104), (49, 104), (47, 126), (39, 126)], g); p.poly([(51, 104), (60, 104), (61, 126), (53, 126)], g); p.shade([(53, 104), (60, 104), (61, 126), (55, 126)], d, 8)
    p.rect(38, 125, 9, 4, "#17141f"); p.rect(53, 125, 9, 4, "#17141f")
    p.poly([(32, 60), (68, 60), (63, 86), (37, 86)], g); p.shade([(52, 60), (68, 60), (63, 86), (54, 86)], d, 9); p.rect(37, 84, 26, 3, d)
    p.line([(35, 63), (26, 48), (28, 32)], g, 7); p.line([(65, 63), (74, 48), (72, 32)], d, 7)
    for x in (28, 72):
        p.oval(x, 26, 7, 8, "#d8303e"); p.oval(x - 2, 23, 3, 3, "#ff7a7a"); p.rect(x - 5, 33, 11, 3, "#ffffff")
    p.oval(50, 50, 8, 9, "#2a1a1e"); p.rect(42, 47, 16, 3, "#3a4a7a"); p.rect(45, 57, 10, 5, "#c88a64")
    p.poly([(42, 62), (58, 62), (55, 70), (45, 70)], "#d8d0dc")
    for x, y in ((12, 30), (18, 22), (86, 26), (90, 38), (82, 16)):
        p.line([(x - 3, y - 1), (x, y + 1), (x + 3, y - 1)], "#4a3a5e")
    return p


def grease():
    p = Poster(30)
    p.sky(["#1a1250", "#4a2a8a", "#c04a9a", "#ff8a9a"], 0, 106); p.stars(30, 50)
    # ferris wheel
    cx, cy, R = 66, 46, 31
    p.line([(cx, cy), (cx - 14, 104)], "#ffd0e8", 2); p.line([(cx, cy), (cx + 14, 104)], "#ffd0e8", 2)
    p.oval(cx, cy, R, R, None, "#ffe14a", 2); p.oval(cx, cy, R - 5, R - 5, None, "#3fe0e8")
    for i in range(12):
        a = i * pi / 6
        x, y = cx + R * cos(a), cy + R * sin(a)
        p.line([(cx, cy), (x, y)], "#ff9ad0"); c = ["#ff3b4f", "#ffe14a", "#3fdc7a", "#3fe0e8"][i % 4]
        p.rect(round(x) - 2, round(y), 5, 5, c); p.rect(round(x) - 3, round(y) - 1, 7, 1, "#ffffff")
    p.oval(cx, cy, 4, 4, "#ff3b4f"); p.oval(cx, cy, 2, 2, "#fff2b0")
    # striped booths
    for x in (2, 28):
        p.rect(x, 90, 22, 16, "#f4e8ff")
        for i in range(0, 22, 4):
            p.poly([(x + i, 84), (x + i + 2, 84), (x + i + 2, 92), (x + i, 92)], "#ff3b6a"); p.poly([(x + i + 2, 84), (x + i + 4, 84), (x + i + 4, 92), (x + i + 2, 92)], "#ffffff")
    p.rect(0, 106, W, 44, "#241a4a"); p.sky(["#3a2a6a", "#1a1238"], 106, H)
    for i in range(18):
        p.rect((i * 11) % 100, 110 + (i * 7) % 36, 6, 1, "#6a4a9a")
    # hot rod with flames
    car(p, 26, 128, 62, "#d8203a", "#9ae8ff"); p.poly([(30, 116), (52, 114), (44, 117), (56, 118), (42, 120), (50, 122), (30, 121)], "#ffa12e"); p.poly([(30, 117), (42, 116), (38, 119), (44, 120), (30, 121)], "#ffe14a"); p.rect(28, 121, 58, 1, "#ffffff")
    # dancing pair
    person(p, 20, 140, 44, INK, la=(-.18, -.95), ra=(.34, -.6), ll=(-.2, 0), rl=(.16, 0)); p.oval(21, 98, 5, 3, "#3a2a5a"); p.line([(17, 106), (16, 118)], "#8a7ac0"); p.line([(14, 112), (10, 100)], "#8a7ac0")
    person(p, 46, 142, 38, "#ff5fb0", la=(-.3, -.64), ra=(.3, -.9), ll=(-.14, 0), rl=(.2, 0), skirt=True, head="#ffd23f"); p.oval(50, 106, 3, 4, "#ffd23f")
    return p


def jaws():
    p = Poster(31)
    p.sky(["#5ac0ec", "#a8e4f4", "#f4f4d8"], 0, 58)
    p.oval(80, 16, 8, 8, "#fff6c0"); cloud(p, 24, 18, 12); cloud(p, 60, 30, 9)
    p.sky(["#3aa0c8", "#1f78a8", "#155a88"], 50, 116)
    # island with a lighthouse, boat with barrels
    p.poly([(0, 52), (8, 45), (24, 44), (32, 52)], "#6a9a5a"); p.rect(12, 30, 6, 15, "#ffffff"); p.rect(12, 35, 6, 3, "#ff3b4f"); p.rect(11, 28, 8, 2, "#3a3a4a"); p.rect(13, 25, 4, 3, "#ffe14a")
    p.poly([(58, 62), (92, 60), (88, 72), (62, 72)], "#f4ece0"); p.rect(59, 66, 32, 2, "#3a7a5a"); p.rect(68, 50, 13, 11, "#e8dcc8"); p.rect(70, 53, 4, 4, "#3a5a7a"); p.rect(76, 53, 4, 4, "#3a5a7a"); p.line([(82, 61), (82, 34)], "#6a4a3a"); p.rect(80, 34, 5, 3, "#6a4a3a"); p.line([(82, 36), (58, 62)], "#c4b8a8")
    # big fin with yellow barrels
    p.poly([(22, 104), (30, 88), (44, 70), (52, 64), (52, 80), (58, 104)], "#5a6a7c"); p.poly([(44, 74), (52, 64), (52, 80), (58, 104), (46, 104)], "#3a4656"); p.line([(26, 96), (44, 70), (52, 64)], "#a8bccc")
    p.rect(51, 82, 3, 4, "#1f78a8")
    for x, y in ((14, 86), (74, 84), (86, 94)):
        p.rect(x, y, 13, 9, "#ffd23f"); p.rect(x + 3, y, 1, 9, "#c8901e"); p.rect(x + 9, y, 1, 9, "#c8901e"); p.rect(x, y, 13, 2, "#fff2a0"); p.line([(x - 2, y + 9), (x + 15, y + 9)], "#e8f8ff", 2)
    for y, a, b in ((104, 14, 66), (108, 8, 74), (102, 24, 30)):
        p.line([(a, y), (b, y)], "#e8f8ff", 2)
    ripples(p, 54, 114, "#8ad4e8", 26)
    # empty beach
    p.poly([(0, 116), (30, 119), (60, 115), (100, 119), (100, 150), (0, 150)], "#f4dc9a"); p.line([(0, 116), (30, 119), (60, 115), (100, 119)], "#ffffff", 3); p.shade([(0, 128), (100, 130), (100, 150), (0, 150)], "#e0c078", 6)
    p.line([(76, 146), (72, 122)], "#ffffff", 2); p.d.chord((54, 108, 88, 138), 175, 355, fill="#ff5a4a"); p.d.chord((64, 108, 78, 138), 175, 355, fill="#ffffff")
    p.poly([(12, 132), (36, 128), (42, 138), (16, 143)], "#3a7ae0"); p.poly([(18, 131), (23, 130), (29, 141), (24, 142)], "#ffffff"); p.oval(48, 142, 4, 4, "#ff3b4f"); p.oval(47, 141, 2, 2, "#ffffff")
    return p


def cinderella_nuts():
    p = Poster(32)
    p.sky(["#5a7ab8", "#a8c0e4", "#f0e4ec", "#ffe8d0"], 0, 96)
    p.oval(74, 26, 8, 8, "#fff8e0")
    # castle on a snowy hill
    p.oval(68, 96, 46, 22, "#ffffff"); p.oval(66, 98, 46, 20, "#d8e4f8")
    for x, y, w, h in ((52, 58, 34, 22), (48, 48, 9, 32), (80, 44, 9, 36), (64, 40, 9, 30)):
        p.rect(x, y, w, h, "#f0dcc0"); p.shade([(x + w // 2, y), (x + w, y), (x + w, y + h), (x + w // 2, y + h)], "#c8a898", 7)
        for q in range(y + 6, y + h - 4, 7):
            p.rect(x + w // 2 - 1, q, 2, 3, "#5a4a6a")
    for x, y, w in ((48, 48, 9), (80, 44, 9), (64, 40, 9)):
        p.poly([(x - 2, y), (x + w + 1, y), (x + w / 2, y - 14)], "#b8504a"); p.line([(x - 2, y), (x + w / 2, y - 14)], "#ffffff")
    p.poly([(52, 58), (86, 58), (82, 53), (56, 53)], "#ffffff")
    p.sky(["#f4f8ff", "#dce8fa", "#b8ccec"], 96, H)
    pine(p, 8, 100, 46, "#2a5a54", "#ffffff"); pine(p, 26, 98, 32, "#34665c", "#ffffff"); pine(p, 94, 104, 34, "#2a5a54", "#ffffff")
    # rider on a white horse
    c, d = "#ffffff", "#a8b8d8"
    p.oval(44, 98, 12, 6, d); p.oval(44, 97, 12, 6, c); p.poly([(52, 96), (58, 84), (64, 82), (69, 88), (63, 89), (58, 100)], c); p.line([(56, 86), (52, 94)], d, 2)
    for a, b in ((36, 26), (40, 38), (50, 56), (54, 66)):
        p.line([(a, 101), ((a + b) / 2, 107), (b, 112)], d, 2)
    p.line([(33, 95), (24, 99), (22, 105)], d, 3)
    p.poly([(42, 80), (48, 80), (50, 96), (30, 100), (38, 90)], "#3a8a5a"); p.oval(45, 76, 4, 4, "#ffcfa8"); p.poly([(40, 75), (50, 74), (46, 69)], "#7a4a2e"); p.line([(50, 73), (54, 68)], "#ff5a6e"); p.line([(47, 85), (57, 88)], "#3a8a5a", 2)
    # three hazelnuts and the lost shoe
    for x, y in ((20, 134), (36, 139), (28, 124)):
        p.oval(x, y, 7, 7, "#a8662e"); p.oval(x - 2, y - 2, 3, 3, "#e0a060"); p.d.chord((x - 7, y - 8, x + 7, y + 3), 180, 360, fill="#6a9a4a"); p.line([(x - 7, y - 2), (x - 4, y), (x - 1, y - 2), (x + 2, y), (x + 6, y - 2)], "#4a7a34"); p.line([(x, y - 8), (x + 1, y - 11)], "#4a3a22")
    p.poly([(56, 128), (63, 126), (72, 135), (84, 138), (88, 142), (72, 143), (62, 138), (60, 143), (57, 143)], "#f0c4e0"); p.line([(63, 126), (72, 135), (84, 138)], "#ffffff", 1); p.oval(76, 136, 2, 2, "#ffd23f"); sparkle(p, 88, 132, 3); sparkle(p, 60, 120, 2)
    # owl on a branch
    p.line([(0, 30), (22, 34), (36, 31)], "#5a4038", 3); p.line([(0, 28), (22, 32), (36, 29)], "#ffffff"); p.oval(16, 22, 7, 10, "#a87a50"); p.oval(16, 25, 4, 6, "#e8cca0"); p.oval(13, 17, 3, 3, "#fff2c0"); p.oval(19, 17, 3, 3, "#fff2c0"); p.dot(13, 17, INK); p.dot(19, 17, INK); p.dot(16, 20, "#e08a2e"); p.poly([(10, 14), (11, 9), (14, 13)], "#a87a50"); p.poly([(22, 14), (21, 9), (18, 13)], "#a87a50")
    for _ in range(50):
        p.dot(p.r.randrange(W), p.r.randrange(H), "#ffffff")
    return p


PACK = [("the-jungle-book", jungle_book), ("mary-poppins", mary_poppins), ("breakfast-at-tiffanys", tiffany), ("space-odyssey", space_odyssey),
        ("once-upon-a-time-in-the-west", once_upon_west), ("101-dalmatians", dalmatians), ("goldfinger", goldfinger), ("star-wars", star_wars),
        ("rocky", rocky), ("grease", grease), ("jaws", jaws), ("three-wishes-for-cinderella", cinderella_nuts)]
