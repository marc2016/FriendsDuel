from math import cos, sin, pi
from kit import Poster, W, H


def jurassic_park():
    p = Poster(3)
    p.sky(["#0a1424", "#12304a", "#1f5a5e", "#3b8a68"], 0, 105)
    # jungle behind
    for x in range(-4, 104, 9):
        h = 48 + p.r.randrange(22)
        p.line([(x, 108), (x + 2, h + 6)], "#0c2a2c", 2)
        for a in range(0, 360, 40):
            p.line([(x + 2, h + 6), (x + 2 + 11 * cos(a * pi / 180), h + 4 + 6 * sin(a * pi / 180) + 3)], "#0c2a2c", 2)
    p.rect(0, 92, W, 58, "#0c2224")
    # dinosaur: neck and head from the right, looking down to the car
    body = [(100, 30), (88, 17), (74, 10), (60, 10), (52, 14), (44, 16), (33, 22), (25, 30), (24, 36), (29, 39),
            (56, 40), (62, 46), (61, 60), (66, 76), (74, 92), (80, 104), (100, 108)]
    p.poly(body, "#5a4a2e")
    p.poly([(29, 45), (34, 50), (52, 55), (62, 55), (66, 44), (56, 41)], "#4a3a26")
    p.poly([(30, 40), (56, 41), (61, 46), (52, 48), (34, 46)], "#7a1f2c")
    p.shade([(100, 60), (84, 46), (66, 50), (62, 60), (74, 92), (80, 104), (100, 108)], "#2f2a22", 9)
    p.poly([(100, 30), (88, 17), (74, 10), (60, 10), (52, 14), (58, 14), (74, 14), (86, 22), (100, 38)], "#8a7440")
    p.shade([(44, 16), (33, 22), (25, 30), (27, 34), (40, 25), (52, 20)], "#a08a4c", 9)
    for i in range(7):
        x = 78 + i * 4
        p.poly([(x, 15 + i * 4), (x + 5, 24 + i * 4), (x - 5, 26 + i * 4)], "#3a3022")
    for x in range(30, 57, 5):
        p.poly([(x, 38), (x + 3, 38), (x + 1, 43)], "#fff2d0")
    for x in range(35, 56, 5):
        p.poly([(x, 49), (x + 2, 49), (x + 1, 45)], "#fff2d0")
    p.oval(55, 23, 4, 3, "#2a2018")
    p.oval(55, 23, 2, 2, "#ffd23f")
    p.rect(55, 21, 1, 5, "#0b0716")
    p.poly([(48, 17), (60, 18), (60, 20), (50, 20)], "#3a3022")
    p.rect(29, 30, 2, 2, "#2a2018")
    # little arm
    p.line([(70, 82), (60, 84), (57, 90)], "#4a3a26", 3)
    p.line([(57, 90), (55, 93)], "#fff2d0")
    p.line([(58, 90), (59, 93)], "#fff2d0")
    # fence with torn cables
    for x in (6, 92):
        p.rect(x, 48, 5, 66, "#8c97a4")
        p.rect(x + 3, 48, 2, 66, "#5a6472")
        p.rect(x - 1, 46, 7, 3, "#ffb52e")
        for y in range(56, 104, 9):
            p.rect(x - 1, y, 7, 2, "#e8eef4")
    for k, y in enumerate(range(57, 104, 9)):
        p.line([(0, y), (6, y)], "#c4ccd6")
        if y > 90:
            p.line([(11, y), (40, y + 3), (92, y)], "#c4ccd6")
        else:
            p.line([(11, y), (16, y + 3), (19, y + 9), (18, y + 16)], "#c4ccd6")
            p.dot(18, y + 17, "#fff0a0"); p.dot(17, y + 18, "#ffd23f"); p.dot(20, y + 17, "#9ad8ff")
    # road and car from behind, headlights on
    p.poly([(28, 104), (62, 104), (92, 150), (0, 150)], "#33302c")
    p.shade([(28, 104), (62, 104), (92, 150), (0, 150)], "#4a4438", 5)
    p.poly([(26, 104), (10, 80), (30, 72), (38, 104)], "#2e6a5c")
    p.shade([(26, 104), (10, 80), (30, 72), (38, 104)], "#c8d89a", 3)
    p.poly([(28, 96), (31, 87), (51, 87), (54, 96)], "#e0e6dc")
    p.poly([(31, 95), (33, 89), (49, 89), (51, 95)], "#1c3440")
    p.rect(36, 91, 3, 4, "#0b0716"); p.rect(44, 91, 3, 4, "#0b0716")
    p.rect(25, 96, 32, 11, "#3f9a4a"); p.rect(25, 96, 32, 2, "#79cc62"); p.rect(25, 103, 32, 4, "#2a6a3a")
    p.rect(26, 99, 4, 3, "#ff3b4f"); p.rect(52, 99, 4, 3, "#ff3b4f")
    p.oval(41, 101, 4, 4, "#15151c", "#8c97a4")
    p.rect(27, 107, 6, 5, "#15151c"); p.rect(49, 107, 6, 5, "#15151c")
    # dashboard with the trembling glass of water
    p.rect(0, 132, W, 18, "#1a1622"); p.rect(0, 132, W, 2, "#4a4060")
    p.poly([(62, 114), (86, 114), (83, 145), (65, 145)], "#9fc4d8")
    p.poly([(63, 121), (85, 121), (82, 144), (66, 144)], "#4a9ac8")
    p.shade([(76, 121), (85, 121), (82, 144), (75, 144)], "#2a6a9c", 8)
    p.oval(74, 121, 11, 3, "#8fdcf4"); p.oval(74, 121, 7, 2, None, "#3a86b8"); p.oval(74, 121, 3, 0, "#ffffff")
    p.oval(74, 114, 12, 3, None, "#e8f6ff")
    p.line([(66, 119), (68, 142)], "#e8f6ff")
    for _ in range(70):
        x, y = p.r.randrange(W), p.r.randrange(128)
        p.line([(x, y), (x - 1, y + 3)], "#7fb0c0")
    return p


def back_to_the_future():
    p = Poster(5)
    p.sky(["#120a2c", "#2a1658", "#5a2a86", "#b0468e"], 0, 110)
    for cx, cy, r in ((10, 12, 14), (30, 6, 15), (54, 10, 14), (80, 5, 18), (98, 15, 12)):
        p.oval(cx, cy, r, r * .55, "#1d1240")
    for cx, cy, r in ((14, 9, 9), (34, 4, 10), (82, 3, 12)):
        p.oval(cx, cy, r, r * .4, "#33205e")
    # town hall
    p.rect(12, 66, 76, 42, "#6a5a86"); p.rect(12, 66, 76, 3, "#a896c0"); p.rect(12, 69, 76, 2, "#40345e")
    p.poly([(26, 66), (50, 50), (74, 66)], "#8a78a6"); p.line([(26, 66), (50, 50), (74, 66)], "#c4b4d8")
    p.rect(37, 28, 26, 32, "#7a6898"); p.rect(37, 28, 5, 32, "#9a88b6"); p.rect(58, 28, 5, 32, "#52446e")
    p.poly([(34, 28), (50, 16), (66, 28)], "#40345e"); p.rect(34, 27, 32, 2, "#c4b4d8")
    p.oval(50, 43, 11, 11, "#40345e"); p.oval(50, 43, 9, 9, "#fff2b0")
    for a in range(0, 360, 30):
        p.dot(round(50 + 8 * cos(a * pi / 180)), round(43 + 8 * sin(a * pi / 180)), "#40345e")
    p.line([(50, 43), (46, 41)], "#0b0716", 2)     # 10:04
    p.line([(50, 43), (53, 37)], "#0b0716")
    p.dot(50, 43, "#ff3b4f")
    for x in range(20, 84, 10):
        p.rect(x, 74, 4, 30, "#a896c0"); p.rect(x + 3, 74, 1, 30, "#6a5a86")
        if x < 80:
            p.rect(x + 5, 78, 4, 9, "#ffd23f" if x in (30, 60) else "#2a1f48")
            p.rect(x + 5, 92, 4, 12, "#2a1f48")
    p.rect(8, 104, 84, 3, "#a896c0"); p.rect(4, 107, 92, 3, "#7a6898")
    # lightning
    p.glow(52, 14, 20, "#6a5ac8", .8)
    bolt = [(72, 0), (62, 6), (67, 8), (55, 12), (58, 14), (50, 17)]
    p.line(bolt, "#9ad8ff", 4); p.line(bolt, "#ffffff", 2)
    p.line([(67, 8), (78, 13), (76, 17), (84, 22)], "#cfeaff")
    p.line([(50, 17), (50, 24)], "#ffffff")
    cable = [(50, 18), (68, 44), (86, 58), (99, 64)]
    p.line(cable, "#ffffff"); p.line([(x, y + 1) for x, y in cable], "#9ad8ff")
    # street with burning tyre tracks
    p.sky(["#33264e", "#1d1530", "#100a1e"], 110, H)
    p.glow(50, 128, 46, "#5a2a4e", .8, .5)
    for s in (-1, 1):
        for i in range(34):
            y = 116 + i
            w = 1 + i / 7
            x = 50 + s * (10 + i * .75)
            f = 3 + i / 5 + p.r.randrange(int(4 + i / 4))
            p.poly([(x - w, y), (x + w, y), (x + p.r.randrange(-1, 2), y - f)], ["#ff5a2e", "#ff8a2e", "#ff3b4f"][i % 3])
        for i in range(0, 34, 1):
            y = 116 + i
            x = 50 + s * (10 + i * .75)
            p.line([(x - i / 12, y), (x + i / 12, y)], "#ffe14a" if i % 3 else "#fff6d0")
    # silver car from behind, door wings open
    p.glow(50, 108, 30, "#3fa8ff", .6, .7)
    for s in (-1, 1):
        p.poly([(50 + s * 9, 94), (50 + s * 27, 82), (50 + s * 29, 85), (50 + s * 14, 99)], "#aab4c4")
        p.line([(50 + s * 9, 94), (50 + s * 27, 82)], "#eef4ff")
        p.poly([(50 + s * 13, 94), (50 + s * 23, 87), (50 + s * 24, 89), (50 + s * 14, 97)], "#22304a")
    p.poly([(37, 100), (41, 91), (59, 91), (63, 100)], "#c4ccd8"); p.poly([(40, 99), (43, 93), (57, 93), (60, 99)], "#22304a")
    for y in (94, 96, 98):
        p.line([(42, y), (58, y)], "#6a7688")
    p.rect(31, 100, 38, 12, "#b4bece"); p.rect(31, 100, 38, 2, "#eef4ff"); p.rect(31, 109, 38, 3, "#5a6474")
    p.rect(33, 103, 9, 5, "#ff3b4f"); p.rect(58, 103, 9, 5, "#ff3b4f"); p.rect(39, 103, 3, 5, "#ffa12e"); p.rect(58, 103, 3, 5, "#ffa12e")
    p.rect(44, 103, 12, 5, "#2a3040"); p.rect(46, 104, 8, 3, "#ffe14a")
    p.rect(39, 95, 5, 6, "#3a4254"); p.rect(56, 95, 5, 6, "#3a4254"); p.rect(40, 95, 3, 2, "#9ae8ff"); p.rect(57, 95, 3, 2, "#9ae8ff")
    p.rect(33, 112, 7, 4, "#0b0716"); p.rect(60, 112, 7, 4, "#0b0716")
    p.line([(29, 100), (29, 111)], "#9ae8ff"); p.line([(70, 100), (70, 111)], "#9ae8ff")
    return p


def matrix():
    p = Poster(8)
    p.rect(0, 0, W, H, "#020805")
    glyphs = [["###", "..#", ".#."], ["#.#", "###", "..#"], [".#.", "###", "#.#"], ["###", "#..", "###"], ["#..", "###", "#.#"], [".##", "#..", ".##"], ["#.#", ".#.", "#.."]]
    for x in range(1, W, 5):
        head = p.r.randrange(20, 170)
        for y in range(head - head % 5, -5, -5):
            age = head - y
            c = "#d8ffe0" if age < 5 else "#5cf07a" if age < 20 else "#22b04a" if age < 48 else "#0f6a2c" if age < 85 else "#0a3a1c"
            p.sprite(x, y, p.r.choice(glyphs), {"#": c})
    # sunglasses, one lens per pill
    for s, pill, light, glow in ((-1, "#ff3b4f", "#ffb0b8", "#5a1420"), (1, "#3a8aff", "#b8dcff", "#142e66")):
        cx = 50 + s * 22
        p.oval(cx, 46, 20, 14, "#8af0a0"); p.oval(cx, 46, 19, 13, "#050a10")
        p.glow(cx, 47, 13, glow, .9)
        p.line([(cx - 13, 41), (cx - 8, 37), (cx - 1, 35)], "#c8ffd4", 2)
        p.line([(cx - 5, 50), (cx + 5, 45)], pill, 7)
        p.oval(cx - 5, 50, 3, 3, pill); p.oval(cx + 5, 45, 3, 3, light); p.line([(cx + 1, 47), (cx + 5, 45)], light, 6)
        p.line([(cx + s * 19, 42), (cx + s * 30, 37)], "#8af0a0", 3)
    p.line([(43, 42), (47, 39), (53, 39), (57, 42)], "#8af0a0", 3)
    # two open hands
    for s, pill, light, glow in ((-1, "#ff3b4f", "#ffc0c6", "#ff3b4f"), (1, "#2f7dff", "#b8dcff", "#3a8aff")):
        X = lambda x: 50 + s * x
        p.poly([(X(8), 150), (X(12), 131), (X(38), 131), (X(43), 150)], "#1c2432")
        p.line([(X(11), 137), (X(39), 137)], "#3a4a5e", 2)
        p.line([(X(38), 131), (X(43), 150)], "#3f7a56")
        skin, dark, lit = ("#b07a56", "#6e4632", "#dca67c")
        p.poly([(X(42), 124), (X(37), 113), (X(27), 107), (X(14), 109), (X(9), 116), (X(12), 127), (X(22), 134), (X(33), 137)], skin)
        for i, (x0, y0, x1, y1) in enumerate([(27, 110, 25, 92), (21, 110, 16, 91), (16, 111, 8, 95), (12, 114, 3, 102)]):
            p.line([(X(x0), y0), (X(x1), y1)], dark, 7); p.line([(X(x0), y0), (X(x1), y1)], skin, 5)
            p.oval(X(x1), y1, 2, 2, lit); p.line([(X(x0 * .5 + x1 * .5 - 2), (y0 + y1) / 2), (X(x0 * .5 + x1 * .5 + 2), (y0 + y1) / 2)], dark)
        p.line([(X(34), 117), (X(41), 103)], dark, 8); p.line([(X(34), 117), (X(41), 103)], skin, 6); p.oval(X(41), 103, 2, 2, lit)
        p.shade([(X(33), 137), (X(22), 134), (X(12), 127), (X(16), 122), (X(30), 128), (X(40), 122), (X(42), 124)], dark, 9)
        p.glow(X(23), 118, 13, glow, .55)
        p.line([(X(30), 122), (X(17), 115)], "#1a0c10", 9)
        p.line([(X(29), 121), (X(18), 115)], pill, 7); p.oval(X(29), 121, 3, 3, pill); p.oval(X(18), 115, 3, 3, light)
        p.line([(X(23), 118), (X(18), 115)], light, 7)
        p.line([(X(28), 118), (X(25), 116)], "#ffffff", 1)
    return p


def finding_nemo():
    p = Poster(4)
    p.sky(["#ff9a5a", "#ffc46a", "#ffe6a0"], 0, 46)
    p.oval(76, 38, 10, 10, "#fff6d0")
    # harbour: sails of the opera and the arch of the bridge
    for r in (22, 20):
        p.d.arc((60 - r, 42 - r, 104 + r, 42 + r), 180, 360, fill="#a8607a")
    for x in range(42, 124, 6):
        p.line([(x, 27), (x, 44)], "#c87a80")
    p.rect(38, 36, 62, 2, "#a8607a")
    p.rect(2, 41, 42, 5, "#b87a6a")
    for x, h in ((4, 12), (12, 18), (21, 23), (31, 15)):
        p.poly([(x, 41), (x + 1, 41 - h * .6), (x + 7, 41 - h), (x + 10, 41 - h * .5), (x + 11, 41)], "#fff6ea")
        p.poly([(x + 7, 41 - h), (x + 10, 41 - h * .5), (x + 11, 41), (x + 8, 41)], "#e0b8a8")
    for x, y in ((60, 9), (70, 14), (49, 15), (88, 8)):
        p.line([(x - 4, y - 2), (x - 1, y), (x, y + 1), (x + 1, y), (x + 4, y - 2)], "#ffffff", 1)
    # water
    p.sky(["#3fd0d8", "#1f9ac4", "#155a9c", "#0e2f66", "#0a1a40"], 46, H)
    for x in range(W):
        y = 46 + round(1.4 * sin(x / 5))
        p.rect(x, 44, 1, y - 44, "#ffe0a0") if y > 45 else None
        p.dot(x, y, "#ffffff"); p.dot(x, y + 1, "#a8f4f0")
    for x in (12, 34, 58, 86):
        p.shade([(x, 48), (x + 7, 48), (x - 8, 118), (x - 22, 118)], "#5cc8d8", 3)

    def fish(cx, cy, k, body, dark, bands):
        p.poly([(cx + 11 * k, cy), (cx + 19 * k, cy - 7 * k), (cx + 17 * k, cy), (cx + 19 * k, cy + 7 * k)], dark)
        p.poly([(cx - 5 * k, cy - 6 * k), (cx + 1 * k, cy - 12 * k), (cx + 9 * k, cy - 5 * k)], dark)
        p.poly([(cx - 1 * k, cy + 6 * k), (cx + 5 * k, cy + 11 * k), (cx + 7 * k, cy + 4 * k)], dark)
        p.oval(cx, cy, 14 * k, 8 * k, body)
        if bands:
            for bx, h, w in ((-5, 7.4, 3), (4, 7.4, 3.2), (11.5, 4, 1.8)):
                p.rect(round(cx + (bx - w / 2) * k) - 1, round(cy - h * k), round(w * k) + 2, round(2 * h * k), "#0b0716")
                p.rect(round(cx + (bx - w / 2) * k), round(cy - h * k), round(w * k), round(2 * h * k), "#ffffff")
            p.poly([(cx - 1 * k, cy + 1 * k), (cx + 4 * k, cy - 1 * k), (cx + 4 * k, cy + 5 * k)], dark)
        p.oval(cx - 9.5 * k, cy - 2 * k, 2.2 * k, 2.4 * k, "#ffffff"); p.oval(cx - 10 * k, cy - 2 * k, 1.1 * k, 1.4 * k, "#0b0716")
        p.line([(cx - 13 * k, cy + 3 * k), (cx - 10 * k, cy + 4 * k)], "#0b0716")

    def bag(cx, cy, r):
        p.poly([(cx - 4, cy - r + 1), (cx - 8, cy - r - 9), (cx + 8, cy - r - 9), (cx + 4, cy - r + 1)], "#c8f4f4")
        p.shade([(cx, cy - r), (cx, cy - r - 9), (cx + 8, cy - r - 9), (cx + 4, cy - r)], "#7fc8dc", 8)
        p.rect(cx - 4, cy - r - 1, 9, 3, "#ff5a6e")
        p.oval(cx, cy, r, r * .96, "#2aa8cc", "#d8fafa", 1)
        p.d.chord((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 205, 335, fill="#9ae8ec")
        p.d.arc((cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3), 150, 215, fill="#ffffff", width=2)
    for cx, cy, r, c, d in ((17, 61, 11, "#ffd23f", "#d08a2a"), (84, 65, 12, "#5a7aff", "#ffd23f")):
        bag(cx, cy, r); fish(cx, cy + 2, .5, c, d, False)
    bag(49, 87, 31); fish(48, 92, 1.45, "#ff8a2e", "#e0561e", True)
    for x, y, r in ((66, 78, 2), (70, 72, 1), (28, 84, 2), (25, 79, 1)):
        p.oval(x, y, r, r, None, "#ffffff")
    # reef far below
    for x in range(-2, 104, 8):
        h = 6 + p.r.randrange(12)
        c = p.r.choice(["#5a2a6e", "#7a2f62", "#2a3a7a"])
        p.oval(x, 150, 7, h, c)
        p.line([(x + 3, 150), (x + 2 + p.r.randrange(4), 146 - h)], c, 2)
    return p


def home_alone():
    p = Poster(12)
    p.sky(["#0b1030", "#1a2456", "#34407e"], 0, 100)
    p.stars(26, 40)
    # house
    p.poly([(12, 52), (28, 28), (76, 28), (90, 52)], "#e8f0ff"); p.poly([(17, 52), (31, 33), (73, 33), (85, 52)], "#6a3a4a")
    p.rect(66, 18, 8, 16, "#8a4040"); p.rect(65, 16, 10, 3, "#e8f0ff")
    p.rect(16, 52, 70, 48, "#b0523e")
    for y in range(54, 100, 4):
        for x in range(16 + (y // 4 % 2) * 4, 86, 8):
            p.rect(x, y, 3, 1, "#8a3a30")
    p.rect(14, 51, 74, 3, "#e8f0ff")
    p.poly([(40, 50), (51, 36), (62, 50)], "#e8f0ff"); p.poly([(43, 51), (51, 40), (59, 51)], "#b0523e")

    def window(x, y, w, h):
        p.rect(x - 1, y - 1, w + 2, h + 2, "#fff6e0"); p.rect(x, y, w, h, "#ffc84a")
        p.rect(x, y, w, 2, "#ffe89a"); p.rect(x + w // 2, y, 1, h, "#fff6e0"); p.rect(x - 2, y + h + 1, w + 4, 2, "#e8f0ff")
    window(21, 58, 13, 13); window(68, 58, 13, 13); window(21, 80, 13, 13); window(68, 80, 13, 13)
    # the only child, in the big window
    p.rect(42, 55, 19, 18, "#fff6e0"); p.rect(43, 56, 17, 16, "#ffd86a")
    p.oval(51, 63, 4, 4, "#ffcfa0"); p.rect(47, 58, 9, 3, "#e0b050"); p.rect(46, 60, 2, 3, "#e0b050"); p.rect(55, 60, 2, 3, "#e0b050")
    p.rect(49, 63, 1, 1, "#0b0716"); p.rect(53, 63, 1, 1, "#0b0716"); p.rect(50, 65, 3, 1, "#c0404a"); p.dot(53, 64, "#c0404a")
    p.rect(45, 68, 13, 4, "#d8303e"); p.rect(50, 68, 3, 4, "#3a9a4a"); p.rect(40, 73, 23, 2, "#e8f0ff")
    # door with wreath
    p.rect(43, 79, 17, 21, "#fff6e0"); p.rect(45, 81, 13, 19, "#2a6a4a"); p.oval(51, 88, 4, 4, None, "#5cc86a", 2); p.rect(50, 91, 3, 2, "#ff3b4f"); p.dot(56, 92, "#ffd23f")
    for i, x in enumerate(range(15, 88, 4)):
        p.rect(x, 54 + i % 2, 2, 2, ["#ff3b4f", "#3fdc7a", "#ffe14a", "#4aa8ff"][i % 4])
    # snow and trees
    for x, y in ((5, 62), (95, 58)):
        for k in range(4):
            p.poly([(x, y + k * 9), (x - 6 - k * 2, y + 13 + k * 9), (x + 6 + k * 2, y + 13 + k * 9)], "#1c4a44")
            p.line([(x - 6 - k * 2, y + 13 + k * 9), (x, y + 10 + k * 9)], "#dce8ff", 1)
    p.sky(["#dce8ff", "#aebfee", "#6a7cc0"], 100, H)
    p.poly([(43, 100), (60, 100), (74, 150), (24, 150)], "#8a98d0")
    p.shade([(43, 100), (60, 100), (74, 150), (24, 150)], "#ffd88a", 4)
    for i in range(7):  # marbles and toy cars on the path
        x, y = 44 + (i * 7) % 16, 104 + i * 3
        p.oval(x, y, 1, 1, ["#ff3b4f", "#3fe0e8", "#ffe14a", "#3fdc7a"][i % 4])
    p.rect(46, 121, 8, 3, "#ff3b4f"); p.rect(48, 119, 4, 2, "#9ad8ff"); p.dot(47, 124, "#0b0716"); p.dot(52, 124, "#0b0716")
    # two burglars seen from behind
    ink, rim = "#0d0b1c", "#5a68a8"
    for x, y, r in ((19, 104, 1.15), (81, 110, .95)):
        p.poly([(x - 15 * r, 150), (x - 14 * r, y + 18), (x - 8 * r, y + 10), (x + 8 * r, y + 10), (x + 14 * r, y + 18), (x + 15 * r, 150)], ink)
        p.oval(x, y, 8 * r, 9 * r, ink)
        p.line([(x - 14 * r, y + 18), (x - 8 * r, y + 10)], rim)
        p.line([(x + 14 * r, y + 18), (x + 8 * r, y + 10)], rim)
    p.rect(9, 95, 21, 5, "#2a2448"); p.oval(19, 95, 9, 6, "#2a2448"); p.oval(19, 88, 2, 2, "#4a4078")
    p.rect(71, 106, 20, 3, "#33264a"); p.poly([(73, 106), (75, 97), (87, 97), (89, 106)], "#33264a"); p.rect(74, 104, 14, 2, "#5a4a78")
    p.line([(36, 146), (37, 112), (41, 108)], "#aab4c4", 2); p.line([(37, 112), (34, 108)], "#aab4c4", 1); p.rect(33, 124, 7, 6, ink)
    # paint tins on ropes
    for x0, x, y, c in ((22, 9, 34, "#3fa8e8"), (80, 89, 26, "#ff5a6e")):
        p.line([(x0, 0), (x, y - 8)], "#d0a868", 1)
        p.line([(x - 6, y), (x, y - 9), (x + 6, y)], "#e8eef4")
        p.rect(x - 7, y, 15, 14, "#aab4c4"); p.rect(x - 7, y, 3, 14, "#e8eef4"); p.rect(x + 5, y, 3, 14, "#6a7488")
        p.rect(x - 7, y + 4, 15, 7, c); p.oval(x, y, 7, 2, c, "#e8eef4"); p.rect(x + 3, y + 1, 3, 7, c)
    for _ in range(60):
        p.dot(p.r.randrange(W), p.r.randrange(H), "#ffffff")
    return p


def fellowship():
    p = Poster(6)
    p.sky(["#1a0810", "#4a1218", "#a02a1c", "#f0702a", "#ffc45a", "#ffd890"], 0, 134)
    for cx, cy, r in ((16, 14, 24), (52, 8, 26), (88, 16, 24)):
        p.oval(cx, cy, r, r * .4, "#260c14")
    p.glow(50, 38, 28, "#ffb84a", .8)
    # fire mountain
    p.poly([(8, 104), (30, 66), (41, 42), (45, 40), (55, 40), (59, 43), (70, 66), (94, 104)], "#3a1a20")
    p.poly([(45, 40), (55, 40), (59, 43), (70, 66), (94, 104), (64, 104), (54, 66)], "#220e16")
    for pts in ([(48, 40), (47, 50), (43, 58), (45, 68), (38, 80), (36, 94)], [(52, 40), (54, 52), (60, 62), (60, 74), (68, 90)]):
        p.line(pts, "#ff5a2e", 3); p.line(pts, "#ffe14a", 1)
    p.oval(50, 40, 5, 2, "#fff2b0")
    for _ in range(26):
        p.dot(50 + p.r.gauss(0, 9), 36 - abs(p.r.gauss(0, 12)), p.r.choice(["#ffe14a", "#ff8a2e", "#fff2b0"]))
    # jagged range
    for base, c, seed in ((88, "#7a3026", 0), (97, "#5a2424", 3)):
        pts = [(0, 150)]
        for i, x in enumerate(range(0, 106, 7)):
            pts.append((x, base - ((i * 7 + seed * 5) % 11) - (9 if i % 2 else 0)))
        p.poly(pts + [(100, 150)], c)
    p.sky(["#5a2424", "#a02a1c", "#f0702a", "#ffc45a", "#ffe6a0"], 97, 134)
    # the ring frames it all
    cx, cy, R = 50, 53, 43
    for r, c in ((R + 1, "#3a1608"), (R, "#a85c12"), (R - 2, "#e89a24"), (R - 4, "#ffd860"), (R - 6, "#e89a24"), (R - 7, "#8a480e")):
        p.d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=c, width=2)
    p.d.arc((cx - R + 2, cy - R + 2, cx + R - 2, cy + R - 2), 205, 262, fill="#fffbe0", width=2)
    p.d.arc((cx - R + 3, cy - R + 3, cx + R - 3, cy + R - 3), 20, 50, fill="#fff2b0", width=1)
    # fine glowing marks, no real letters
    for a in range(-12, 372, 6):
        x, y = cx + (R - 3.5) * cos(a * pi / 180), cy + (R - 3.5) * sin(a * pi / 180)
        if a % 5 != 1:
            p.dot(round(x), round(y), "#ff4a1e")
            if a % 4 == 0:
                p.dot(round(x + cos(a * pi / 180)), round(y + sin(a * pi / 180)), "#ff4a1e")
    # ridge with the nine
    p.poly([(0, 133), (14, 131), (34, 129), (60, 126), (84, 124), (100, 122), (100, 150), (0, 150)], "#0d0710")
    p.line([(0, 133), (14, 131), (34, 129), (60, 126), (84, 124), (100, 122)], "#c04a24")
    ground = lambda x: 133 - x * .11
    tall, small = 15, 9
    for i, (x, h) in enumerate([(91, tall + 2), (81, small), (74, small), (66, small), (58, small), (48, tall), (38, small + 2), (28, tall), (17, tall)]):
        y = round(ground(x)) + 1
        w = 3 if h > 12 else 2
        p.poly([(x - 1, y - h + 3), (x + 1, y - h + 3), (x + w + 1, y), (x - w - 1, y)], "#0d0710")
        p.oval(x, y - h + 2, 1.6, 1.8, "#0d0710")
        p.rect(x - w - 1, y, 2 * w + 3, 2, "#0d0710")
        if i == 0:
            p.poly([(x - 5, y - h + 1), (x + 5, y - h + 1), (x + 1, y - h - 7)], "#0d0710"); p.line([(x + 6, y - h - 3), (x + 6, y)], "#0d0710"); p.dot(x + 6, y - h - 4, "#fff6d0")
        if i == 6:
            p.line([(x - 4, y - h + 2), (x + 3, y - 4)], "#0d0710"); p.rect(x - 6, y - h, 3, 4, "#0d0710"); p.rect(x - 2, y - 7, 5, 4, "#0d0710")
        if i == 7:
            p.d.arc((x - 7, y - h, x + 1, y - 2), 90, 270, fill="#0d0710")
        if i == 8:
            p.oval(x - 3, y - 7, 3, 3, "#0d0710", "#7a3020")
    for _ in range(14):
        x = p.r.randrange(W); p.line([(x, 150), (x + p.r.randrange(-3, 4), 134 - p.r.randrange(8))], "#241018")
    return p


def philosophers_stone():
    p = Poster(9)
    p.sky(["#080a24", "#141a4a", "#26367a", "#4a62a8"], 0, 106)
    p.stars(46, 70)
    p.glow(25, 24, 27, "#4a62a8", .7)
    p.oval(25, 24, 14, 14, "#fff6d8"); p.oval(20, 20, 3, 3, "#e8d8a8"); p.oval(30, 29, 4, 3, "#e8d8a8"); p.oval(29, 17, 2, 2, "#e8d8a8")
    # cliff and castle
    p.poly([(20, 108), (30, 96), (40, 92), (100, 88), (100, 110)], "#141430")
    wall, lit, roof = "#2c2a58", "#46427e", "#17163a"

    def tower(x, y, w, h):
        p.rect(x, y, w, h, wall); p.rect(x, y, 2, h, lit)
        p.rect(x - 1, y, w + 2, 2, lit)
        p.poly([(x - 2, y), (x + w + 1, y), (x + w / 2 - .5, y - w * 1.7)], roof); p.line([(x - 2, y), (x + w / 2 - .5, y - w * 1.7)], "#5a5898")
        for k, yy in enumerate(range(y + 5, y + h - 4, 7)):
            p.rect(x + w // 2 - 1 + (k % 2) * 2, yy, 2, 3, "#ffd23f")
    p.rect(42, 76, 56, 18, wall); p.rect(42, 76, 56, 2, lit)
    for x in range(42, 98, 4):
        p.rect(x, 74, 2, 2, lit)
    tower(83, 52, 11, 42); tower(66, 46, 9, 46); tower(56, 64, 7, 30); tower(75, 62, 6, 26); tower(42, 70, 8, 25); tower(94, 68, 7, 25)
    for x in range(52, 82, 5):
        p.rect(x, 82, 2, 6, "#ffc84a"); p.dot(x, 81, "#ffc84a")
    p.line([(20, 108), (30, 96), (40, 92)], "#5a5898")
    # lake with lantern boats
    p.sky(["#2a3a7a", "#16205a", "#0a0e30"], 106, H)
    p.shade([(17, 106), (33, 106), (36, 128), (12, 128)], "#a8b0d0", 3)
    for x, y, k in ((62, 115, 1), (36, 122, 1), (80, 131, 2), (30, 141, 2)):
        p.glow(x + 5 * k, y - 4 * k, 6 * k, "#e0a040", .7)
        p.poly([(x - 6 * k, y - k), (x + 6 * k, y - k), (x + 4 * k, y + 2 * k), (x - 4 * k, y + 2 * k)], "#2c1a24")
        p.line([(x - 6 * k, y - k), (x + 6 * k, y - k)], "#a87a3a")
        for q in (-3, 0):
            p.poly([(x + q * k - k, y - k), (x + q * k + k, y - k), (x + q * k, y - 4 * k)], "#0a0818"); p.oval(x + q * k, y - 4 * k, .8 * k, .8 * k, "#0a0818")
        p.line([(x + 5 * k, y - k), (x + 5 * k, y - 5 * k)], "#a87a3a"); p.rect(x + 5 * k - k // 2, y - 5 * k, k + 1, k + 1, "#fff2a0")
        p.line([(x + 5 * k, y + 3 * k), (x + 5 * k, y + 6 * k)], "#ffc84a")
    # snowy owl bringing a letter
    white, sh, dk = "#ffffff", "#c4cce8", "#7a84b4"
    p.poly([(43, 40), (30, 22), (12, 38), (2, 60), (10, 57), (12, 63), (19, 58), (22, 64), (28, 58), (34, 62), (43, 56)], white)
    p.poly([(55, 40), (66, 18), (84, 28), (98, 48), (89, 47), (88, 53), (80, 50), (78, 56), (71, 52), (65, 58), (56, 56)], white)
    for pts in ([(10, 57), (24, 37)], [(19, 58), (29, 38)], [(28, 58), (34, 42)], [(89, 47), (74, 31)], [(80, 50), (69, 33)], [(71, 52), (63, 38)]):
        p.line(pts, sh, 2)
    for x, y in ((14, 45), (22, 34), (28, 45), (80, 36), (72, 28), (68, 42), (20, 48)):
        p.rect(x, y, 3, 1, dk)
    p.oval(49, 53, 10, 15, white); p.shade([(49, 40), (60, 48), (58, 66), (49, 68)], sh, 8)
    for x, y in ((44, 54), (50, 57), (54, 52), (47, 61), (52, 63)):
        p.rect(x, y, 2, 1, dk)
    p.oval(49, 36, 10, 9, white); p.oval(45, 37, 4, 4, sh); p.oval(54, 37, 4, 4, sh)
    for x in (45, 54):
        p.oval(x, 37, 2.5, 2.5, "#ffc42e"); p.rect(x, 36, 2, 3, "#0b0716")
    p.poly([(48, 39), (51, 39), (49.5, 43)], "#3a3448")
    p.rect(45, 67, 2, 4, "#e0a040"); p.rect(52, 67, 2, 4, "#e0a040")
    p.rect(35, 70, 30, 19, "#a8863e"); p.rect(36, 71, 28, 17, "#fff0c4")
    p.line([(36, 71), (50, 81), (63, 71)], "#c8a45e"); p.line([(36, 87), (46, 79)], "#e0c488"); p.line([(63, 87), (53, 79)], "#e0c488")
    p.oval(50, 81, 4, 4, "#a01828"); p.oval(50, 81, 2, 2, "#e03a48")
    return p


def forrest_gump():
    p = Poster(11)
    p.sky(["#5ab4ec", "#9ad8f4", "#e0f4ec"], 0, 84)
    for cx, cy, r in ((10, 30, 12), (22, 32, 8), (72, 62, 12), (84, 60, 9)):
        p.oval(cx, cy, r, r * .45, "#ffffff")
    # park, path to the horizon
    p.oval(20, 92, 46, 20, "#5aa85a"); p.oval(84, 94, 46, 20, "#4a9850")
    p.sky(["#6abc5a", "#4a9a4a"], 84, 112)
    for x, y in ((8, 78), (92, 80), (76, 79)):
        p.rect(x, y, 2, 8, "#6a4630"); p.oval(x, y - 4, 7, 7, "#3a8444"); p.oval(x - 2, y - 6, 4, 3, "#66b858")
    # old oak above, with hanging moss
    p.poly([(100, 0), (100, 96), (90, 96), (92, 60), (84, 34), (62, 18), (40, 14), (40, 10), (66, 12), (84, 20), (86, 0)], "#5a3a2c")
    p.shade([(100, 0), (100, 96), (96, 96), (96, 40), (88, 20), (90, 0)], "#3a241e", 9)
    for i in range(34):
        x, y = p.r.randrange(24, 104), p.r.randrange(-4, 17)
        p.oval(x, y, 7, 5, ["#2f7a3c", "#3f9446", "#266a38"][i % 3])
    for i in range(16):
        x, y = p.r.randrange(30, 100), p.r.randrange(0, 14)
        p.oval(x, y, 3, 2, "#6cbc52")
    for x in range(28, 100, 6):
        n = 8 + p.r.randrange(16)
        p.line([(x, 18), (x + 1, 18 + n)], "#8aa880", 1); p.line([(x + 1, 18), (x + 2, 14 + n)], "#a8c49a", 1)
    # pavement
    p.sky(["#e8d8b8", "#cdb692"], 112, H)
    p.rect(0, 112, W, 2, "#a88e6a")
    for i, x in enumerate(range(-20, 130, 22)):
        p.line([(50 + (x - 50) * .8, 114), (50 + (x - 50) * 1.5, 150)], "#b09a76")
    p.line([(0, 128), (100, 128)], "#b09a76")
    # empty bench
    p.shade([(8, 122), (94, 122), (90, 128), (4, 128)], "#7a664e", 10)
    for y in (78, 84, 90):
        p.rect(10, y, 78, 4, "#b8764a"); p.rect(10, y, 78, 1, "#e0a070"); p.rect(10, y + 3, 78, 1, "#7a462e")
    for x in (15, 48, 81):
        p.rect(x, 75, 3, 48, "#2a2c38"); p.rect(x, 75, 1, 48, "#5a6074")
    p.rect(7, 101, 84, 3, "#d08c5a"); p.rect(7, 104, 84, 4, "#a8643e"); p.rect(7, 108, 84, 1, "#6a3a28")
    p.rect(13, 109, 4, 16, "#2a2c38"); p.rect(81, 109, 4, 16, "#2a2c38")
    # box of chocolates with a bow on the open lid
    p.poly([(24, 95), (28, 81), (52, 81), (48, 95)], "#e03a54"); p.poly([(27, 93), (30, 83), (49, 83), (46, 93)], "#ff7088")
    p.rect(22, 95, 28, 7, "#c02440"); p.rect(22, 95, 28, 2, "#fff2e0")
    for i, x in enumerate(range(24, 48, 5)):
        p.oval(x + 1, 95, 2, 2, ["#5a2e20", "#8a4a2c", "#f4dcb8"][i % 3]); p.dot(x, 94, "#c88a5a")
    p.oval(35, 88, 3, 2, "#ffd23f"); p.oval(41, 88, 3, 2, "#ffd23f"); p.rect(37, 87, 3, 3, "#d0982a")
    # small suitcase
    p.rect(58, 86, 24, 16, "#8a5a34"); p.rect(58, 86, 24, 2, "#b8804e"); p.rect(62, 86, 2, 16, "#5a3820"); p.rect(76, 86, 2, 16, "#5a3820"); p.rect(66, 83, 8, 1, "#3a2418"); p.rect(66, 83, 1, 3, "#3a2418"); p.rect(73, 83, 1, 3, "#3a2418"); p.rect(69, 90, 3, 2, "#ffd23f")
    # muddy running shoes in front
    for x, y in ((26, 129), (49, 133)):
        p.poly([(x, y), (x + 8, y), (x + 13, y + 5), (x + 21, y + 7), (x + 22, y + 12), (x - 1, y + 12)], "#f8f4ec")
        p.poly([(x, y + 6), (x + 8, y + 9), (x + 22, y + 9), (x + 22, y + 12), (x - 1, y + 12)], "#d8d0c0")
        p.line([(x + 1, y + 9), (x + 7, y + 4), (x + 11, y + 9)], "#e03a3a", 2)
        p.rect(x - 1, y + 12, 24, 3, "#8a6a48"); p.rect(x, y, 8, 2, "#3a5ac0")
        for q in range(3):
            p.line([(x + 9 + q * 3, y + 2 + q * 2), (x + 11 + q * 3, y + 1 + q * 2)], "#3a5ac0")
        for _ in range(14):
            p.dot(x + p.r.randrange(22), y + 9 + p.r.randrange(4), "#8a6a48")
    # the feather
    spine = [(5, 72), (12, 64), (22, 56), (34, 50), (50, 46)]
    vane = [(13, 63), (15, 56), (23, 49), (36, 44), (51, 45), (44, 52), (33, 57), (22, 62), (15, 66)]
    p.poly(vane, "#ffffff")
    p.shade([(13, 64), (22, 56), (34, 50), (51, 46), (44, 52), (33, 57), (22, 62), (15, 66)], "#b8cce0", 9)
    for x, y in ((20, 57), (28, 53), (36, 49)):  # barbs, and gaps in the vane
        p.line([(x, y), (x + 5, y - 5)], "#cfdcec"); p.line([(x + 1, y), (x + 8, y + 1)], "#94aeca")
    p.poly([(26, 47), (29, 50), (30, 46)], "#7cc8f0"); p.poly([(35, 57), (34, 53), (38, 55)], "#a8dcf4")
    p.line(spine, "#5a7ca4")
    return p


PACK = [("jurassic-park", jurassic_park), ("back-to-the-future", back_to_the_future), ("matrix", matrix),
       ("finding-nemo", finding_nemo), ("home-alone", home_alone), ("lord-of-the-rings", fellowship),
       ("harry-potter", philosophers_stone), ("forrest-gump", forrest_gump)]
