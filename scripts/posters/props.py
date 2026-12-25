"""Things that several posters share."""
from math import cos, sin, pi

INK = "#0b0716"


def person(p, x, y, h, c, la=(-.16, -.42), ra=(.16, -.42), ll=(-.09, 0), rl=(.09, 0), skirt=False, w=None, head=None, lean=0):
    """Feet at y, height h; limb ends as shares of the height, seen from the feet."""
    w = w or max(1, round(h * .11))
    hip, neck = (x + lean * .5, y - h * .48), (x + lean, y - h * .8)
    for lx, ly in (ll, rl):
        p.line([hip, (x + lx * h, y + ly * h)], c, w)
    for ax, ay in (la, ra):
        p.line([(neck[0], neck[1] + h * .05), (x + ax * h, y + ay * h)], c, max(1, w - 1))
    p.poly([(neck[0] - h * .11, neck[1]), (neck[0] + h * .11, neck[1]), (hip[0] + h * .08, hip[1] + h * .05), (hip[0] - h * .08, hip[1] + h * .05)], c)
    if skirt:
        p.poly([(hip[0] - h * .05, hip[1] - h * .08), (hip[0] + h * .05, hip[1] - h * .08), (hip[0] + h * .2, y - h * .2), (hip[0] - h * .2, y - h * .2)], c)
    p.oval(neck[0], y - h * .9, h * .085, h * .1, head or c)


def cloud(p, x, y, r, c="#ffffff", low=None):
    if low:
        cloud(p, x, y + 2, r, low)
    p.oval(x, y, r, r * .45, c); p.oval(x - r * .35, y - r * .3, r * .45, r * .4, c); p.oval(x + r * .3, y - r * .35, r * .5, r * .45, c)


def palm(p, x, y, h, trunk="#6a4630", leaf="#2f9a4a", lean=4, light=None):
    p.line([(x, y), (x + lean * .3, y - h * .5), (x + lean, y - h)], trunk, max(2, h // 14))
    for a in (-170, -140, -100, -60, -30, 5, 175):
        r = h * .34
        ex, ey = x + lean + r * cos(a * pi / 180), y - h + r * .7 * sin(a * pi / 180)
        p.line([(x + lean, y - h), (ex, ey), (ex + (3 if ex > x + lean else -3), ey + h * .12)], light if light and a in (-140, -60) else leaf, 2)


def pine(p, x, y, h, c="#1c4a44", snow=None):
    for k in range(3):
        t, b, w = y - h + k * h * .22, y - h + (k + 1.7) * h * .3, h * (.13 + k * .08)
        p.poly([(x, t), (x - w, b), (x + w, b)], c)
        if snow:
            p.line([(x, t), (x - w, b)], snow)
    p.rect(round(x) - 1, y - 2, 3, 3, "#3a2418")


def skyline(p, y, c, lit=None, lo=12, hi=40, step=9):
    x = -2
    while x < 100:
        w, h = step - 3 + p.r.randrange(6), lo + p.r.randrange(hi - lo + 1)
        p.rect(x, y - h, w, h, c)
        if lit:
            for wy in range(y - h + 2, y - 2, 4):
                for wx in range(x + 1, x + w - 1, 3):
                    if p.r.random() < .45:
                        p.rect(wx, wy, 1, 2, lit)
        x += w + p.r.randrange(2)


def moon(p, x, y, r, c="#fff6d8", s="#e8d8a8"):
    p.oval(x, y, r, r, c); p.oval(x - r * .4, y - r * .3, r * .2, r * .2, s); p.oval(x + r * .3, y + r * .3, r * .28, r * .22, s); p.oval(x + r * .25, y - r * .5, r * .13, r * .13, s)


def sparkle(p, x, y, r, c="#ffffff"):
    p.line([(x - r, y), (x + r, y)], c); p.line([(x, y - r), (x, y + r)], c)


def ripples(p, y0, y1, c, n=24, w=8, x0=0, x1=100):
    for _ in range(n):
        x, y = p.r.randrange(x0, x1), p.r.randrange(y0, y1)
        p.line([(x, y), (x + p.r.randrange(2, w), y)], c)


def rays(p, x, y, c, n=12, r=160, share=.5, turn=0):
    for i in range(n):
        a, b = (turn + i * 360 / n) * pi / 180, (turn + (i + share) * 360 / n) * pi / 180
        p.poly([(x, y), (x + r * cos(a), y + r * sin(a)), (x + r * cos(b), y + r * sin(b))], c)


def car(p, x, y, w, c, glass="#9ad8ff", dark="#1a1622", light="#ffe14a", top=True):
    """Side view, driving left, wheels on y."""
    h = w * .22
    p.poly([(x, y - h * .5), (x + w * .04, y - h * 1.1), (x + w * .3, y - h * 1.3), (x + w * .97, y - h * 1.3), (x + w, y - h * .5)], c)
    if top:
        p.poly([(x + w * .26, y - h * 1.3), (x + w * .38, y - h * 2.2), (x + w * .72, y - h * 2.2), (x + w * .84, y - h * 1.3)], c)
        p.poly([(x + w * .31, y - h * 1.35), (x + w * .4, y - h * 2), (x + w * .53, y - h * 2), (x + w * .53, y - h * 1.35)], glass)
        p.poly([(x + w * .57, y - h * 1.35), (x + w * .57, y - h * 2), (x + w * .7, y - h * 2), (x + w * .78, y - h * 1.35)], glass)
    p.rect(round(x + w * .02), round(y - h), 3, 2, light)
    for q in (.2, .78):
        p.oval(x + w * q, y - h * .4, h * .55, h * .55, dark); p.oval(x + w * q, y - h * .4, h * .22, h * .22, "#c4ccd8")


def glasses(p, x, y, r, c=INK, shine="#9ad8ff"):
    for s in (-1, 1):
        p.poly([(x + s * 2, y - r * .5), (x + s * (2 * r + 2), y - r * .6), (x + s * (2 * r), y + r * .4), (x + s * (r * 1.3), y + r * .8), (x + s * r * .5, y + r * .5)], c)
        p.line([(x + s * r - 2, y + 1), (x + s * r + 2, y - r * .4)], shine)
    p.rect(round(x) - 2, round(y - r * .5), 5, 2, c)


def feline(p, x, y, k, c):
    """Sitting cat from behind."""
    p.oval(x, y - 7 * k, 5 * k, 7 * k, c); p.oval(x, y - 16 * k, 4 * k, 3.6 * k, c)
    for s in (-1, 1):
        p.poly([(x + s * 4 * k, y - 16 * k), (x + s * 3.6 * k, y - 22 * k), (x + s * .6 * k, y - 18.5 * k)], c)
    p.line([(x + 4 * k, y - 2 * k), (x + 9 * k, y - 3 * k), (x + 9 * k, y - 8 * k)], c, max(1, round(1.6 * k)))
