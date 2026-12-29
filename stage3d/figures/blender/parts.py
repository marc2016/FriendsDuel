"""All models of the avatar kit, named like the parts in web/src/avatar/parts.ts."""

import itertools
import math

import numpy as np

import skeleton as bones
from shapes import (
    Part, Rounded, blob, ellipse, grid_faces, rotation, signed_power, smooth_steps, tube, turned,
    turned_profile,
)

HEAD = Rounded((0, 1.36, 0), (0.262, 0.25, 0.235), 2.7)
EYE_X, EYE_Y, MOUTH_Y, BROW_Y = 0.105, 1.395, 1.25, 1.475
PARTS = []


def part(name):
    made = Part(name)
    PARTS.append(made)
    return made


# --- Bodies ---------------------------------------------------------------------------------

HEIGHTS = (0.60, 0.68, 0.80, 0.92, 1.04, 1.095, 1.14)
# Half width and half depth of the trunk at these heights.
TRUNKS = {
    'SLIM': ((0.135, 0.150, 0.150, 0.160, 0.155, 0.110, 0.075), (0.100, 0.112, 0.108, 0.115, 0.105, 0.085, 0.065)),
    'MEDIUM': ((0.165, 0.182, 0.185, 0.195, 0.185, 0.125, 0.075), (0.115, 0.130, 0.135, 0.140, 0.122, 0.090, 0.065)),
    'STURDY': ((0.180, 0.198, 0.215, 0.245, 0.235, 0.150, 0.080), (0.125, 0.142, 0.155, 0.170, 0.150, 0.100, 0.065)),
    'ROUND': ((0.205, 0.275, 0.325, 0.310, 0.250, 0.145, 0.080), (0.170, 0.245, 0.285, 0.262, 0.190, 0.110, 0.065)),
}


class Trunk:
    def __init__(self, build):
        self.widths, self.depths = TRUNKS[build]

    def at(self, turn, y, off=0.0):
        """The point of the surface at a height; `turn` in degrees from the front to the left."""
        width = smooth_steps(HEIGHTS, self.widths, y) + off
        depth = smooth_steps(HEIGHTS, self.depths, y) + off
        t = math.radians(turn)
        power = 2 / 2.5
        return np.array([width * signed_power(math.sin(t), power), y, depth * signed_power(math.cos(t), power)])

    def front(self, x, y, off=0.0, back=False):
        width = smooth_steps(HEIGHTS, self.widths, y) + off
        depth = smooth_steps(HEIGHTS, self.depths, y) + off
        z = depth * max(1 - abs(x / width) ** 2.5, 0) ** (1 / 2.5)
        return np.array([x, y, -z if back else z])

    def shell(self, top, bottom, off, rows, sides=32):
        """A closed band around the body, its edges bent in."""
        levels = [(top + 0.004, off - 0.03)] + [(y, off) for y in np.linspace(top, bottom, rows)]
        levels += [(bottom - 0.004, off - 0.03)]
        points = [self.at(360 * s / sides, y, o) for y, o in levels for s in range(sides)]
        return points, grid_faces(len(levels), sides, True)

    def patch(self, left, right, top, bottom, off, back=False, columns=7, rows=7):
        """A piece of cloth on the front or back; the edges are numbers or functions of y."""
        edge = lambda value, y: value(y) if callable(value) else value
        points = []
        for row, y in enumerate(np.linspace(top, bottom, rows)):
            for column, x in enumerate(np.linspace(edge(left, y), edge(right, y), columns)):
                rim = row in (0, rows - 1) or column in (0, columns - 1)
                points.append(self.front(x, y, -0.004 if rim else off, back))
        faces = grid_faces(rows, columns, False)
        return points, [face[::-1] for face in faces] if back else faces

    def whole(self, rows=13):
        levels = list(np.linspace(1.14, 0.63, rows))
        sides = 32
        points = [self.at(360 * s / sides, y) for y in levels for s in range(sides)]
        points += [self.at(360 * s / sides, 0.625, -0.03) for s in range(sides)]
        faces = grid_faces(len(levels) + 1, sides, True)
        return points, faces


STRIPE = 0.072


def striped(middle):
    return 'dark' if middle[1] < 1.03 and int((middle[1] - 0.60) / (STRIPE / 2)) % 2 else 'top'


def bodies():
    for build in TRUNKS:
        trunk = Trunk(build)
        hips = part(f'hips_{build}')
        seat = [trunk.at(360 * s / 24, y, o) for y, o in ((0.70, -0.012), (0.66, -0.006), (0.62, -0.01), (0.585, -0.04), (0.57, -0.09)) for s in range(24)]
        hips.add((seat, grid_faces(5, 24, True) + [[96 + s for s in range(24)][::-1]]), 'trousers', 'hips')

        for top in ('TEE', 'HOODIE', 'STRIPES', 'DUNGAREES', 'JACKET', 'SWEATER'):
            body = part(f'top_{top}_{build}')
            if top == 'STRIPES':
                # Rows as high as half a stripe keep its edges straight.
                body.add(trunk.whole(29), striped, bones.trunk)
            else:
                body.add(trunk.whole(), 'top', bones.trunk)
            add_top(body, top, trunk)
        host_suit(part(f'host_suit_{build}') if build == 'MEDIUM' else None, trunk)


def add_top(body, top, trunk):
    t = bones.trunk
    if top == 'TEE':
        body.add(trunk.shell(0.655, 0.632, 0.006, 3), 'top_shade', t)
    if top == 'HOODIE':
        # A pocket like a trapeze, two cords and the hood on the back.
        edge = lambda y: 0.115 - (y - 0.68) * 0.32
        body.add(trunk.patch(lambda y: -edge(y), edge, 0.80, 0.68, 0.014), 'top_shade', t)
        for x in (-0.045, 0.045):
            cord = [trunk.front(x, y, 0.010) for y in np.linspace(1.04, 0.90, 6)]
            body.add(tube(cord, 0.008, 6), 'white', t)
        body.add(trunk.shell(0.665, 0.625, 0.012, 3), 'top_shade', t)
        hood = blob((0, 1.055, -0.135), (0.165, 0.10, 0.075), 2.3)
        body.add(turned(hood, (0, 1.055, -0.13), x=-18), 'top', 'chest')
        body.add(turned(blob((0, 1.115, -0.135), (0.115, 0.03, 0.045), 2.2), (0, 1.055, -0.13), x=-18), 'top_shade', 'chest')
    if top == 'DUNGAREES':
        body.add(trunk.shell(0.80, 0.63, 0.012, 7), 'dungarees', t)
        half = 0.105
        body.add(trunk.patch(-half, half, 0.965, 0.77, 0.014), 'dungarees', t)
        body.add(trunk.patch(-half, half, 0.93, 0.77, 0.014, back=True), 'dungarees', t)
        body.add(trunk.patch(-0.055, 0.055, 0.915, 0.835, 0.020), 'dungarees_shade', t)
        for x in (-0.082, 0.082):
            front = [trunk.front(x * s, y, 0.006) for y, s in ((0.95, 1), (1.0, 1.02), (1.05, 1.05), (1.085, 1.05))]
            back = [trunk.front(x * s, y, 0.006, True) for y, s in ((1.085, 1.05), (1.05, 1.05), (1.0, 1.02), (0.92, 1))]
            body.add(tube(front + back, 0.017, 8), 'dungarees', 'chest')
            body.add(blob(trunk.front(x, 0.945, 0.020), (0.018, 0.018, 0.012), 2, 3), 'white', 'chest')
    if top == 'JACKET':
        zipper = [trunk.front(0, y, 0.002) for y in np.linspace(1.05, 0.64, 12)]
        body.add(tube(zipper, 0.010, 6), 'dark', t)
        for sign in (-1, 1):
            inner = lambda y, s=sign: s * 0.016
            outer = lambda y, s=sign: s * (0.02 + max(y - 0.90, 0) * 0.62)
            left, right = (inner, outer) if sign > 0 else (outer, inner)
            body.add(trunk.patch(left, right, 1.05, 0.90, 0.016), 'top_shade', t)
            pocket = sorted((sign * 0.06, sign * 0.125))
            body.add(trunk.patch(*pocket, 0.735, 0.715, 0.012, columns=6, rows=4), 'top_shade', t)
        body.add(trunk.shell(0.672, 0.628, 0.014, 4), 'top_shade', t)
    if top == 'SWEATER':
        # The ribbed hem changes between two tones.
        points, faces = trunk.shell(0.70, 0.622, 0.016, 5, 64)
        places = itertools.count()
        body.add((points, faces), lambda _middle: 'top' if next(places) % 2 else 'top_shade', t)


def host_suit(body, trunk):
    if body is None:
        return
    t = bones.trunk
    body.add(trunk.whole(), 'suit', t)
    body.add(trunk.shell(0.66, 0.626, 0.008, 3), 'suit_edge', t)
    opening = lambda y: 0.018 + max(y - 0.76, 0) * 0.20
    body.add(trunk.patch(lambda y: -opening(y), opening, 1.075, 0.76, 0.010, rows=12), 'shirt', t)
    for sign in (-1, 1):
        inner = lambda y, s=sign: s * (opening(y) - 0.006)
        outer = lambda y, s=sign: s * (opening(y) + 0.012 + 0.034 * math.sin(math.pi * min(max((y - 0.76) / 0.32, 0), 1)))
        left, right = (inner, outer) if sign > 0 else (outer, inner)
        body.add(trunk.patch(left, right, 1.075, 0.76, 0.020, rows=12, columns=6), 'suit_edge', t)
    for y in (0.735, 0.69):
        body.add(blob(trunk.front(0, y, 0.004), (0.014, 0.014, 0.010), 2, 4), 'suit_edge', t)
    collar = [(0.10 * math.sin(a), 1.10 + 0.012 * math.cos(a), 0.088 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 24, False)]
    body.add(tube(collar, 0.028, 8, closed=True), 'shirt', 'chest')
    body.add(blob((0, 1.075, 0.135), (0.022, 0.024, 0.020), 2.4, 4), 'bow_tie', 'chest')
    wing = blob((0.055, 1.075, 0.128), (0.042, 0.036, 0.018), 2.6, 5)
    wing = [np.array([p[0], 1.075 + (p[1] - 1.075) * (0.5 + (p[0] - 0.013) * 7), p[2]]) for p in wing[0]], wing[1]
    body.add_both(wing, 'bow_tie', 'chest')


def scarf():
    around = np.linspace(0, 2 * math.pi, 24, False)
    ring = lambda width, depth, y, tilt: [(width * math.sin(a), y + tilt * math.cos(a), depth * math.cos(a) + 0.004) for a in around]
    made = part('scarf')
    made.add(tube(ring(0.142, 0.122, 1.088, -0.010), 0.046, 8, closed=True), 'scarf', 'chest')
    made.add(tube(ring(0.132, 0.114, 1.128, 0.004), 0.038, 8, closed=True), 'scarf_shade', 'chest')


# --- Limbs ----------------------------------------------------------------------------------

def limbs():
    x = bones.SHOULDER_X
    arm_heights = [1.045, 1.0, 0.95, 0.90, 0.87, 0.85, 0.83, 0.81, 0.79, 0.75, 0.70, 0.65]

    def arm_with(name, end, sleeve, role, cuff=None, bare=True):
        made = part(name)
        if bare:
            made.add_both(tube([(x, y, 0) for y in arm_heights[2:]], 0.043, 10), 'skin', bones.arm)
        rows = sorted({y for y in arm_heights if y > end} | {end}, reverse=True)
        if callable(role):
            rows = list(np.arange(1.045, end - 0.001, -STRIPE / 4))
        made.add_both(tube([(x, y, 0) for y in rows], [sleeve] * len(rows), 10), role, bones.arm)
        if cuff:
            made.add_both(tube([(x, end + 0.022, 0), (x, end - 0.004, 0)], sleeve + 0.009, 10), cuff, bones.arm)
        hand = Hand(made)
        return hand

    arm_with('arms_TEE', 0.915, 0.062, 'top', 'top_shade')
    arm_with('arms_DUNGAREES', 0.915, 0.062, 'top', 'top_shade')
    arm_with('arms_HOODIE', 0.675, 0.060, 'top', 'top_shade', bare=False)
    arm_with('arms_STRIPES', 0.675, 0.056, striped, bare=False)
    arm_with('arms_JACKET', 0.675, 0.061, 'top', 'top_shade', bare=False)
    arm_with('arms_SWEATER', 0.675, 0.062, 'top', 'top_shade', bare=False)
    arm_with('arms_HOST', 0.675, 0.058, 'suit', 'shirt', bare=False)

    legs = part('legs')
    hip = bones.HIP_X
    heights = [0.64, 0.58, 0.52, 0.48, 0.455, 0.43, 0.405, 0.38, 0.33, 0.26, 0.18, 0.12]
    legs.add_both(tube([(hip, y, 0) for y in heights], [0.088, 0.087, 0.084, 0.081, 0.080, 0.079, 0.078, 0.077, 0.076, 0.075, 0.075, 0.076], 10), 'trousers', bones.leg)
    legs.add_both(blob((hip, 0.062, 0.035), (0.074, 0.052, 0.128), 2.6, 5), 'shoes', 'foot.L')
    legs.add_both(blob((hip, 0.020, 0.036), (0.079, 0.020, 0.134), 3.2, 4), 'shoes_shade', 'foot.L')


def Hand(made):
    x = bones.SHOULDER_X
    made.add_both(blob((x, 0.600, 0.004), (0.046, 0.058, 0.052), 2.3, 5), 'skin', 'hand.L')
    thumb = tube([(x - 0.012, 0.622, 0.040), (x - 0.018, 0.592, 0.060)], 0.018, 8)
    made.add_both(thumb, 'skin', 'hand.L')
    return made


# --- Heads ----------------------------------------------------------------------------------

def heads():
    head = part('head')
    head.add(blob(HEAD.centre, HEAD.radii, HEAD.power, 8), 'skin', 'head')
    head.add(tube([(0, 1.06, -0.005), (0, 1.16, -0.005)], 0.075, 14), 'skin', 'neck')
    head.add_both(blob((0.258, 1.36, -0.005), (0.030, 0.052, 0.040), 2.2, 5), 'skin', 'head')
    nose = HEAD.front(0, 1.325)
    head.add(blob(nose, (0.026, 0.021, 0.022), 2, 5), 'skin', 'head')


def add_eye(face, x, y, width, height):
    """A dark eye with a small light in it."""
    middle = HEAD.front(x, y)
    turn = math.degrees(math.atan2(x * 0.5, 0.235))
    face.add(turned(blob(middle, (width, height, 0.014), 2.2, 4), middle, y=turn), 'dark', 'head')
    light = HEAD.front(x + 0.009, y + height * 0.42, 0.011)
    face.add(blob(light, (0.010, 0.011, 0.005), 2, 2), 'white', 'head')


def line(face, points, radius, role='dark', off=0.002):
    face.add(tube([HEAD.front(x, y, off) for x, y in points], radius, 8), role, 'head')


def curve(x, y, width, bend, count=9):
    """A bow: `bend` above zero has its middle lower than its ends."""
    return [(x + width * s, y - bend * (1 - s * s)) for s in np.linspace(-1, 1, count)]


def faces():
    for mood in ('idle', 'blink', 'happy', 'shocked', 'sad'):
        face = part(f'face_{mood}')
        for sign in (-1, 1):
            x = sign * EYE_X
            if mood == 'idle':
                add_eye(face, x, EYE_Y, 0.030, 0.043)
            elif mood == 'blink':
                line(face, curve(x, EYE_Y - 0.006, 0.034, 0.010), 0.010)
            elif mood == 'happy':
                line(face, curve(x, EYE_Y - 0.012, 0.038, -0.034), 0.012)
                face.add(HEAD.patch(ellipse(sign * 0.176, 1.292, 0.034, 0.022), 0.003), 'blush', 'head')
            elif mood == 'shocked':
                add_eye(face, x, EYE_Y, 0.036, 0.050)
                line(face, curve(x, BROW_Y + 0.004, 0.044, -0.014), 0.010)
            elif mood == 'sad':
                add_eye(face, x, EYE_Y - 0.008, 0.029, 0.038)
                line(face, [(x - sign * 0.040, BROW_Y + 0.004), (x, BROW_Y - 0.010), (x + sign * 0.042, BROW_Y - 0.034)], 0.010)
        if mood in ('idle', 'blink'):
            line(face, curve(0, MOUTH_Y + 0.010, 0.058, 0.026), 0.010)
        elif mood == 'happy':
            smile = [(0.074 * math.cos(a), MOUTH_Y + 0.022 + (0.076 if math.sin(a) < 0 else 0.010) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 22, False)]
            face.add(HEAD.patch(smile, 0.004), 'dark', 'head')
            face.add(HEAD.patch(ellipse(0, MOUTH_Y - 0.028, 0.036, 0.018), 0.008), 'blush', 'head')
        elif mood == 'shocked':
            face.add(HEAD.patch(ellipse(0, MOUTH_Y - 0.008, 0.040, 0.052), 0.004), 'dark', 'head')
            face.add(HEAD.patch(ellipse(0, MOUTH_Y - 0.032, 0.024, 0.018), 0.008), 'blush', 'head')
        elif mood == 'sad':
            line(face, curve(0, MOUTH_Y - 0.018, 0.052, -0.030), 0.010)


# --- Hair and headgear ----------------------------------------------------------------------

def hairline(front, side, back):
    """The edge of the hair: its rise in the front, at the ears and at the back."""

    def rim(turn):
        turn = abs((turn + 180) % 360 - 180)
        return smooth_steps((0, 48, 78, 110, 180), (front, front, side, back, back), turn)

    return rim


def on_head(made, shape, role):
    made.add(shape, role, 'head')


def hairstyles():
    part('hair_BALD')

    short = part('hair_SHORT')
    on_head(short, HEAD.dome(hairline(38, 8, -28), 0.030), 'hair')
    # The fringe is swept to one side.
    for i, turn in enumerate((-38, -22, -6, 10, 26, 40)):
        root, tip = HEAD.at(turn + 10, 58, 0.026), HEAD.at(turn - 6, 35 + i, 0.022)
        middle = HEAD.at(turn + 3, 47, 0.040)
        on_head(short, tube([root, middle, tip], [0.040, 0.040, 0.020], 8), 'hair')

    curly = part('hair_CURLY')
    on_head(curly, HEAD.dome(hairline(42, 4, -30), 0.034), 'hair')
    golden = math.pi * (3 - math.sqrt(5))
    rim = hairline(40, -12, -34)
    for i in range(96):
        rise = math.degrees(math.asin(1 - 2 * (i + 0.5) / 96))
        turn = math.degrees(i * golden) % 360
        if rise > rim(turn) + 2:
            size = 0.056 + 0.010 * ((i * 7) % 5) / 4
            on_head(curly, blob(HEAD.at(turn, rise, 0.034), (size,) * 3, 2, 2), 'hair')

    long = part('hair_LONG')
    on_head(long, HEAD.dome(hairline(44, 0, -30), 0.032), 'hair')
    points, columns = [], 25
    turns = np.linspace(62, 298, columns)
    heights = np.concatenate([np.linspace(1.585, 1.38, 7), np.linspace(1.30, 0.97, 6)])
    for off in (0.044, 0.004):
        for y in heights:
            for turn in turns:
                t = math.radians(turn)
                end = 1 - 0.35 * max(0, (1.06 - y) / 0.10) if off > 0.02 else 1
                # Close to the head at the top, straight down from the ears on.
                closer = max(1 - (max(y - 1.36, 0) / 0.25) ** 2.7, 0) ** (1 / 2.7)
                width, depth = 0.262 * closer + off * end, 0.235 * closer + off * end
                points.append(np.array([width * signed_power(math.sin(t), 0.8), y, depth * signed_power(math.cos(t), 0.8)]))
    rows = len(heights)
    outer = grid_faces(rows, columns, False)
    inner = [[c + rows * columns for c in face[::-1]] for face in outer]
    edge = [r * columns for r in range(rows)] + [(rows - 1) * columns + c for c in range(1, columns)]
    edge += [r * columns + columns - 1 for r in range(rows - 2, -1, -1)] + list(range(columns - 2, 0, -1))
    rims = []
    for i, a in enumerate(edge):
        b = edge[(i + 1) % len(edge)]
        rims.append([a, a + rows * columns, b + rows * columns, b])
    on_head(long, (points, outer + inner + rims), 'hair')
    for sign in (-1, 1):
        lock = [HEAD.at(sign * 6, 62, 0.022), HEAD.at(sign * 32, 48, 0.036), HEAD.at(sign * 56, 26, 0.030), HEAD.at(sign * 66, 0, 0.022), HEAD.at(sign * 66, -22, 0.024)]
        on_head(long, tube(lock, [0.034, 0.046, 0.046, 0.040, 0.026], 10), 'hair')

    bun = part('hair_BUN')
    on_head(bun, HEAD.dome(hairline(43, 6, -30), 0.026), 'hair')
    on_head(bun, blob((0, 1.695, -0.02), (0.105, 0.092, 0.105), 2.1, 6), 'hair')
    tie = [(0.066 * math.sin(a), 1.622, -0.02 + 0.066 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 16, False)]
    on_head(bun, tube(tie, 0.020, 8, closed=True), 'hair_shade')

    afro = part('hair_AFRO')
    ball = Rounded((0, 1.43, -0.03), (0.375, 0.335, 0.335), 2.15)
    # The hair is much thicker than the head, so its edge is bent in down to the head.
    rim = hairline(29, -6, -48)
    points, sides, rows = [], 36, 12
    for row in range(rows):
        for s in range(sides):
            turn = 360 * s / sides
            bump = 0.007 * math.sin(math.radians(turn * 9)) * math.sin(row * 1.9)
            points.append(ball.at(turn, 89.5 + (rim(turn) - 89.5) * row / (rows - 1), bump))
    for down, share in ((5, 0.70), (5, 0.35), (1, 0.0)):
        for s in range(sides):
            turn = 360 * s / sides
            outside, inside = ball.at(turn, rim(turn) - down), HEAD.at(turn, hairline(40, 6, -34)(turn), -0.01)
            points.append(inside + (outside - inside) * share)
    on_head(afro, (points, grid_faces(rows + 3, sides, True) + [list(range(sides))]), 'hair')

    mohawk = part('hair_MOHAWK')
    for i, angle in enumerate(np.linspace(47, 172, 9)):
        turn, rise = (0, angle) if angle <= 90 else (180, 180 - angle)
        foot = HEAD.at(turn, rise, -0.01)
        out = foot - HEAD.centre
        out = out / np.linalg.norm(out)
        out = out + np.array([0, 0.25, -0.30])
        out = out / np.linalg.norm(out)
        length = 0.13 + 0.065 * math.sin(math.pi * (i + 1.5) / 10)
        on_head(mohawk, tube([foot, foot + out * length * 0.5, foot + out * length], [0.052, 0.046, 0.020], 10), 'hair')

    cap = part('hair_CAP')
    on_head(cap, HEAD.dome(hairline(31, 24, 14), 0.036), 'cap')
    band = [HEAD.at(t, hairline(32, 25, 15)(t), 0.036) for t in np.linspace(0, 360, 36, False)]
    on_head(cap, tube(band, 0.011, 6, closed=True), 'dark')
    on_head(cap, blob((0, 1.655, 0), (0.024, 0.014, 0.024), 2, 4), 'cap_shade')
    points = []
    columns, rows = 17, 6
    for side in (0, 1):
        for row in range(rows):
            for column in range(columns):
                turn = -62 + 124 * column / (columns - 1)
                reach = row / (rows - 1) * math.cos(math.radians(turn * 90 / 62)) ** 0.55 if abs(turn) < 62 else 0
                root = HEAD.at(turn, hairline(32, 25, 15)(turn), 0.026)
                thick = 0.018 * (1 - 0.75 * (row / (rows - 1)) ** 3)
                points.append(root + np.array([0, -0.045 * reach**2 - side * thick, 0.175 * reach]))
    # Rows run outwards, so the upper side is seen from above.
    upper = grid_faces(rows, columns, False)
    lower = [[c + rows * columns for c in face[::-1]] for face in upper]
    rim_row = [(rows - 1) * columns + c for c in range(columns)]
    front = [[a, a + rows * columns, b + rows * columns, b] for a, b in zip(rim_row, rim_row[1:])]
    on_head(cap, (points, upper + lower + front), 'cap')

    beanie = part('hair_BEANIE')
    tall = Rounded((0, 1.40, -0.005), (0.285, 0.285, 0.262), 2.4)
    on_head(beanie, tall.dome(hairline(24, 22, 12), 0.004), 'beanie')
    brim = lambda t: tall.at(t, hairline(25, 22, 12)(t), 0.004)
    on_head(beanie, tube([brim(t) for t in np.linspace(0, 360, 40, False)], 0.036, 10, closed=True, flat=1.0), 'beanie_brim')
    on_head(beanie, blob((0, 1.725, -0.005), (0.066, 0.066, 0.066), 2, 5), 'white')

    hat = part('hair_TOP_HAT')
    on_head(hat, turned_profile([(0.0, 1.900), (0.165, 1.900), (0.178, 1.892), (0.181, 1.88), (0.172, 1.70), (0.172, 1.62), (0.172, 1.55)], 32), 'top_hat')
    on_head(hat, turned_profile([(0.170, 1.638), (0.179, 1.634), (0.179, 1.576), (0.170, 1.572)], 32), 'hat_band')
    on_head(hat, turned_profile([(0.12, 1.566), (0.18, 1.568), (0.31, 1.574), (0.320, 1.564), (0.31, 1.550), (0.12, 1.542)], 32, depth=0.94), 'top_hat')

    crown = part('hair_CROWN')
    sides = 48
    points = []
    tall = lambda s: 0.115 + 0.085 * abs(((s * 8 / sides) % 1) * 2 - 1)
    ring = lambda r, y: lambda s: np.array([r * math.sin(2 * math.pi * s / sides), y(s), r * 0.93 * math.cos(2 * math.pi * s / sides)])
    for level in (ring(0.196, lambda s: 1.555), ring(0.212, lambda s: 1.550 + tall(s)), ring(0.232, lambda s: 1.550 + tall(s)), ring(0.212, lambda s: 1.545), ring(0.196, lambda s: 1.555)):
        points += [level(s) for s in range(sides)]
    faces_of_ring = grid_faces(5, sides, True)
    on_head(crown, (points, faces_of_ring), 'gold')
    for i in range(8):
        turn = 2 * math.pi * i / 8
        tip = (0.222 * math.sin(turn), 1.757, 0.207 * math.cos(turn))
        on_head(crown, blob(tip, (0.018,) * 3, 2, 2), 'gold')
    lower = [(0.214 * math.sin(a), 1.557, 0.199 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 32, False)]
    on_head(crown, tube(lower, 0.014, 8, closed=True), 'gold')
    for turn in (0, 90, 180, 270):
        t = math.radians(turn)
        spot = np.array([0.220 * math.sin(t), 1.617, 0.205 * math.cos(t)])
        on_head(crown, turned(blob(spot, (0.026, 0.030, 0.014), 2, 5), spot, y=turn), 'jewel')

    phones = part('hair_HEADPHONES')
    bow = [(0.298 * math.sin(a), 1.385 + 0.268 * math.cos(a), -0.005) for a in np.linspace(-1.62, 1.62, 25)]
    on_head(phones, tube(bow, 0.030, 10), 'headphones')
    phones.add_both(blob((0.288, 1.355, -0.005), (0.046, 0.092, 0.080), 2.8, 6), 'headphones', 'head')
    phones.add_both(blob((0.330, 1.355, -0.005), (0.014, 0.056, 0.048), 2.4, 5), 'headphones_shade', 'head')


# --- Extras ---------------------------------------------------------------------------------

def frame(x, y, width, height, count=24):
    return [
        (x + width * signed_power(math.cos(a), 0.6), y + height * signed_power(math.sin(a), 0.6))
        for a in np.linspace(0, 2 * math.pi, count, False)
    ]


def extras():
    def spectacles(name, lens, rim, thick, width, height):
        made = part(name)
        off = 0.030
        for sign in (-1, 1):
            outline = frame(sign * 0.106, EYE_Y - 0.004, width, height)
            made.add(HEAD.patch(outline, off), lens, 'head')
            made.add(tube([HEAD.front(x, y, off) for x, y in outline], thick, 6, closed=True), rim, 'head')
            bow = [HEAD.front(sign * 0.180, EYE_Y + 0.022, off), HEAD.at(sign * 62, 8.5, 0.030), HEAD.at(sign * 82, 7, 0.022), HEAD.at(sign * 96, 4, 0.018)]
            made.add(tube(bow, thick * 0.9, 5), rim, 'head')
        bridge = [HEAD.front(x, EYE_Y + 0.012 + 0.010 * (1 - abs(x) / 0.034), off + 0.002) for x in np.linspace(-0.034, 0.034, 5)]
        made.add(tube(bridge, thick, 8), rim, 'head')

    spectacles('extra_GLASSES', 'lens', 'dark', 0.0095, 0.076, 0.064)
    spectacles('extra_SUNGLASSES', 'sunglasses', 'sunglasses', 0.011, 0.080, 0.058)

    beard = part('extra_BEARD')
    # A band from ear to ear around the mouth, which stays free.
    columns, rows, points = 33, 8, []
    for row in range(rows):
        across = row / (rows - 1)
        for column in range(columns):
            a = math.pi * column / (columns - 1)
            side = math.cos(a)
            inner = np.array([-side * 30, -21 - 23 * math.sin(a) ** 0.8])
            outer = np.array([-side * 86, -4 - 70 * math.sin(a) ** 0.55])
            turn, rise = inner + (outer - inner) * across
            thick = 0.036 * math.sin(math.pi * min(max(across, 0.0), 1)) ** 0.6 - 0.004
            points.append(HEAD.at(turn, rise, thick))
    beard.add((points, grid_faces(rows, columns, False)), 'hair', 'head')

    freckles = part('extra_FRECKLES')
    for sign in (-1, 1):
        for x, y in ((0.118, 1.312), (0.150, 1.326), (0.182, 1.310), (0.136, 1.290), (0.168, 1.288)):
            freckles.add(HEAD.patch(ellipse(sign * x, y, 0.0085, 0.0085, 8), 0.004), 'freckles', 'head')


# --- The robot and the host -----------------------------------------------------------------

def robot():
    body = part('robot')
    head = Rounded((0, 1.375, 0), (0.29, 0.245, 0.225), 5)
    body.add(blob(head.centre, head.radii, 5, 7), 'metal', 'head')
    body.add(blob((0, 1.375, 0.195), (0.225, 0.125, 0.045), 5, 6), 'visor', 'head')
    body.add_both(blob((0.298, 1.375, 0), (0.026, 0.066, 0.066), 3, 5), 'joint', 'head')
    body.add(tube([(0, 1.60, 0), (0, 1.70, 0)], 0.018, 8), 'joint', 'head')
    body.add(blob((0, 1.745, 0), (0.052, 0.052, 0.052), 2, 6), 'scarf', 'head')
    body.add(tube([(0, 1.03, 0), (0, 1.16, 0)], 0.080, 14), 'joint', 'neck')
    body.add(blob((0, 0.895, 0), (0.235, 0.190, 0.165), 5, 6), 'metal', 'chest')
    body.add(blob((0, 0.665, 0), (0.185, 0.075, 0.140), 4, 5), 'joint', 'hips')
    body.add(blob((0, 0.945, 0.158), (0.105, 0.080, 0.022), 5, 5), 'scarf', 'chest')
    body.add_both(blob((0.165, 0.765, 0.160), (0.018, 0.018, 0.014), 2, 2), 'joint', 'chest')

    x, hip = bones.SHOULDER_X, bones.HIP_X
    body.add_both(blob((x, 1.03, 0), (0.066, 0.066, 0.066), 2, 4), 'metal', 'upper_arm.L')
    heights = [1.0, 0.95, 0.90, 0.87, 0.85, 0.83, 0.81, 0.79, 0.75, 0.70, 0.66]
    body.add_both(tube([(x, y, 0) for y in heights], 0.040, 10), 'joint', bones.arm)
    body.add_both(blob((x, 0.61, 0), (0.060, 0.058, 0.060), 4, 5), 'metal', 'hand.L')
    heights = [0.62, 0.55, 0.48, 0.455, 0.43, 0.405, 0.38, 0.30, 0.20, 0.12]
    body.add_both(tube([(hip, y, 0) for y in heights], 0.052, 10), 'joint', bones.leg)
    body.add_both(blob((hip, 0.43, 0.012), (0.062, 0.050, 0.060), 3, 5), 'metal', 'lower_leg.L')
    body.add_both(blob((hip, 0.055, 0.030), (0.085, 0.055, 0.130), 4.5, 5), 'metal', 'foot.L')

    screen = lambda x, y: np.array([x, y, 0.243])
    for mood in ('idle', 'blink', 'happy', 'shocked', 'sad'):
        face = part(f'face_robot_{mood}')
        for sign in (-1, 1):
            x, y = sign * 0.100, 1.375
            if mood == 'idle':
                face.add(blob(screen(x, y), (0.036, 0.040, 0.008), 4, 5), 'robot_eyes', 'head')
            elif mood == 'blink':
                face.add(blob(screen(x, y), (0.036, 0.008, 0.008), 4, 5), 'robot_eyes', 'head')
            elif mood == 'happy':
                face.add(tube([screen(x + dx, y - 0.026 + 0.055 * (1 - (dx / 0.05) ** 2)) for dx in np.linspace(-0.05, 0.05, 9)], 0.013, 8), 'robot_eyes', 'head')
            elif mood == 'shocked':
                face.add(tube([screen(x + dx, y + dy) for dx, dy in frame(0, 0, 0.046, 0.056, 20)], 0.012, 8, closed=True), 'robot_eyes', 'head')
            elif mood == 'sad':
                face.add(tube([screen(x - sign * 0.045, y + 0.022), screen(x, y + 0.004), screen(x + sign * 0.045, y - 0.026)], 0.015, 8), 'robot_eyes', 'head')


def host():
    hair = part('hair_HOST')
    on_head(hair, HEAD.dome(hairline(41, 6, -30), 0.032), 'hair')
    for i, turn in enumerate((-34, -16, 2, 20, 38)):
        # Combed back from the forehead.
        path = [HEAD.at(turn, 40, 0.020), HEAD.at(turn * 0.95, 56, 0.056), HEAD.at(turn * 0.8, 76, 0.040)]
        on_head(hair, tube(path, [0.030, 0.050, 0.040], 8), 'hair')

    microphone = part('microphone')
    x, y = bones.SHOULDER_X, 0.60
    microphone.add(tube([(x, y, -0.05), (x, y, 0.13)], [0.017, 0.022], 10), 'microphone', 'hand.L')
    microphone.add(blob((x, y, 0.165), (0.038, 0.038, 0.042), 2, 6), 'microphone_grille', 'hand.L')


def all_parts():
    bodies()
    scarf()
    limbs()
    heads()
    faces()
    hairstyles()
    extras()
    robot()
    host()
    return PARTS
