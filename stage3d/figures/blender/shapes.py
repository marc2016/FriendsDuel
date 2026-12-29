"""Shapes the figures are made of. All measures are metres in the axes of Godot: x to the left
hand of the figure, y up, z to where the figure looks."""

import math

import numpy as np


class Part:
    """One model: points, faces with their colour role, and the bones that move each point."""

    def __init__(self, name):
        self.name = name
        self.points, self.faces, self.roles, self.weights = [], [], [], []

    def add(self, shape, role, bone):
        """`role` and `bone` are names, or functions: role(middle of the face), bone(point)."""
        points, faces = shape
        first = len(self.points)
        for point in points:
            self.points.append(tuple(point))
            self.weights.append(bone(point) if callable(bone) else {bone: 1.0})
        for face in faces:
            self.faces.append([first + corner for corner in face])
            middle = np.mean([points[corner] for corner in face], axis=0)
            self.roles.append(role(middle) if callable(role) else role)
        return self

    def add_both(self, shape, role, bone):
        """The shape and its mirror image; '.L' in bone names becomes '.R'."""
        self.add(shape, role, bone)
        flip = lambda name: name.replace('.L', '.R')
        at = lambda point: np.array([-point[0], point[1], point[2]])
        if callable(bone):
            mirrored = lambda point: {flip(n): w for n, w in bone(at(point)).items()}
        else:
            mirrored = flip(bone)
        mirrored_role = (lambda middle: role(at(middle))) if callable(role) else role
        return self.add(mirror(shape), mirrored_role, mirrored)


def mirror(shape):
    points, faces = shape
    return [np.array([-p[0], p[1], p[2]]) for p in points], [face[::-1] for face in faces]


def turned(shape, about, x=0.0, y=0.0, z=0.0):
    """The shape turned around a point by angles in degrees, first x, then y, then z."""
    points, faces = shape
    about = np.array(about)
    turn = rotation(x, y, z)
    return [turn @ (np.array(p) - about) + about for p in points], faces


def rotation(x=0.0, y=0.0, z=0.0):
    (cx, sx), (cy, sy), (cz, sz) = (
        (math.cos(math.radians(a)), math.sin(math.radians(a))) for a in (x, y, z)
    )
    turn_x = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    turn_y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    turn_z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return turn_z @ turn_y @ turn_x


def grid_faces(rows, columns, closed):
    """Faces between rows of points; seen from outside when the columns run against the clock
    (from +z to +x) and the rows run down."""
    faces = []
    for row in range(rows - 1):
        for column in range(columns if closed else columns - 1):
            right = (column + 1) % columns
            a, b = row * columns + column, row * columns + right
            faces.append([a, a + columns, b + columns, b])
    return faces


def blob(centre, radii, power=2.0, detail=5):
    """A ball (power 2) that turns into a box with round edges as the power grows."""
    index, points, faces = {}, [], []

    def corner(p):
        key = tuple(np.round(p, 6))
        if key not in index:
            index[key] = len(points)
            direction = np.array([math.tan(c * math.pi / 4) for c in p])
            length = np.sum(np.abs(direction) ** power) ** (1 / power)
            points.append(np.array(centre) + direction / length * np.array(radii))
        return index[key]

    steps = np.linspace(-1, 1, detail + 1)
    for axis in range(3):
        for side in (-1, 1):
            u, v = (axis + 1) % 3, (axis + 2) % 3
            for i in range(detail):
                for j in range(detail):
                    square = []
                    for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                        p = np.zeros(3)
                        p[axis], p[u], p[v] = side, steps[a], steps[b]
                        square.append(corner(p))
                    faces.append(square if side > 0 else square[::-1])
    return points, faces


def tube(path, radii, sides=10, closed=False, flat=1.0, cap=True):
    """A round pipe along a path; `flat` squeezes it along the second axis of its section."""
    path = [np.array(p, float) for p in path]
    radii = [radii] * len(path) if np.isscalar(radii) else list(radii)
    count = len(path)
    if not closed and cap:
        # Round ends: two smaller rings beyond each end.
        start, end = path[0] - path[1], path[-1] - path[-2]
        start, end = start / np.linalg.norm(start), end / np.linalg.norm(end)
        first, last = radii[0], radii[-1]
        path = (
            [path[0] + start * first * s for s in (0.98, 0.7)]
            + path
            + [path[-1] + end * last * s for s in (0.7, 0.98)]
        )
        radii = [first * 0.2, first * 0.72] + radii + [last * 0.72, last * 0.2]
        count = len(path)
    points, normal = [], None
    for i, p in enumerate(path):
        if closed:
            along = path[(i + 1) % count] - path[i - 1]
        else:
            along = path[min(i + 1, count - 1)] - path[max(i - 1, 0)]
        along = along / np.linalg.norm(along)
        if normal is None:
            normal = np.array([0.0, 0, 1]) if abs(along[2]) < 0.9 else np.array([0.0, 1, 0])
        normal = normal - along * np.dot(normal, along)
        normal /= np.linalg.norm(normal)
        across = np.cross(along, normal)
        for side in range(sides):
            turn = 2 * math.pi * side / sides
            points.append(p + radii[i] * (math.cos(turn) * normal * flat + math.sin(turn) * across))
    faces = []
    for i in range(count if closed else count - 1):
        for side in range(sides):
            a, b = i * sides + side, i * sides + (side + 1) % sides
            c, d = (a + sides) % len(points), (b + sides) % len(points)
            faces.append([a, b, d, c])
    if not closed:
        faces.append(list(range(sides))[::-1])
        faces.append([(count - 1) * sides + side for side in range(sides)])
    return points, faces


def turned_profile(profile, sides=24, centre=(0, 0), depth=1.0):
    """A lathe shape from (radius, y) pairs, from top to bottom; `depth` squeezes it along z."""
    points = [
        np.array([
            centre[0] + r * math.sin(2 * math.pi * s / sides),
            y,
            centre[1] + r * math.cos(2 * math.pi * s / sides) * depth,
        ])
        for r, y in profile
        for s in range(sides)
    ]
    return points, grid_faces(len(profile), sides, True)


def signed_power(value, exponent):
    return math.copysign(abs(value) ** exponent, value)


class Rounded:
    """The surface of a box with round edges, addressed by direction: `turn` in degrees from the
    front to the left hand, `rise` from -90 (below) to 90 (above)."""

    def __init__(self, centre, radii, power):
        self.centre, self.radii, self.power = np.array(centre), np.array(radii), power

    def at(self, turn, rise, off=0.0):
        t, r = math.radians(turn), math.radians(rise)
        way = np.array([math.cos(r) * math.sin(t), math.sin(r), math.cos(r) * math.cos(t)])
        reach = np.sum(np.abs(way) ** self.power) ** (-1 / self.power)
        return self.centre + way * reach * (self.radii + off)

    def front(self, x, y, off=0.0):
        """The point of the front surface at x and y."""
        radii = self.radii + off
        left = 1 - abs((x - self.centre[0]) / radii[0]) ** self.power
        left -= abs((y - self.centre[1]) / radii[1]) ** self.power
        return np.array([x, y, self.centre[2] + radii[2] * max(left, 0) ** (1 / self.power)])

    def dome(self, rim, off, turns=32, rows=9):
        """A thick bowl over the top down to rise `rim(turn)`, its edge bent in to the surface."""
        points = []
        turn_steps = [360 * i / turns for i in range(turns)]
        for row in range(rows):
            share = row / (rows - 1)
            for turn in turn_steps:
                rise = 89.5 + (rim(turn) - 89.5) * share
                points.append(self.at(turn, rise, off))
        for down, part in ((2.5, 0.6), (2.5, -0.2)):
            for turn in turn_steps:
                points.append(self.at(turn, rim(turn) - down, off * part))
        faces = grid_faces(rows + 2, turns, True)
        faces.append(list(range(turns)))
        return points, faces

    def patch(self, outline, off):
        """A flat sticker on the front, from (x, y) points against the clock around its middle."""
        middle = np.mean(outline, axis=0)
        rings = [1.0, 0.66, 0.33]
        points = [self.front(*(middle + (np.array(p) - middle) * s), off) for s in rings for p in outline]
        points.append(self.front(*middle, off))
        count, faces = len(outline), []
        for ring in range(len(rings) - 1):
            for i in range(count):
                j = (i + 1) % count
                a, b = ring * count + i, ring * count + j
                faces.append([a, b, b + count, a + count])
        last = (len(rings) - 1) * count
        faces += [[last + i, last + (i + 1) % count, len(points) - 1] for i in range(count)]
        return points, faces


def ellipse(x, y, width, height, count=16):
    return [
        (x + width * math.cos(2 * math.pi * i / count), y + height * math.sin(2 * math.pi * i / count))
        for i in range(count)
    ]


def smooth_steps(keys, values, at):
    """A soft curve through the values (Catmull-Rom)."""
    keys, values = np.array(keys, float), np.array(values, float)
    slopes = np.gradient(values, keys)
    i = int(np.clip(np.searchsorted(keys, at) - 1, 0, len(keys) - 2))
    width = keys[i + 1] - keys[i]
    t = float(np.clip((at - keys[i]) / width, 0, 1))
    return (
        (2 * t**3 - 3 * t**2 + 1) * values[i]
        + (t**3 - 2 * t**2 + t) * width * slopes[i]
        + (-2 * t**3 + 3 * t**2) * values[i + 1]
        + (t**3 - t**2) * width * slopes[i + 1]
    )
