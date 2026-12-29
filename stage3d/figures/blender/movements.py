"""The movements, as poses over time. A pose names for each bone its turn (3x3) and, for the hips
and the parts of the arms, how far they are moved. All angles are in the axes of the world."""

import math

import numpy as np

import skeleton as bones
from shapes import rotation

FRAMES_PER_SECOND = 30
WALK_SPEED, RUN_SPEED = 1.0, 4.0
THIGH, SHIN = bones.HIP_JOINT - bones.KNEE, bones.KNEE - bones.ANKLE
UPPER_ARM, FOREARM = bones.SHOULDER - bones.ELBOW, bones.ELBOW - 0.60
SEATED = np.array([0.0, -0.12, -0.18])

# Only these bones are moved; the places of shoulders and legs belong to the build of a figure.
MOVED = ('hips', 'lower_arm.L', 'lower_arm.R', 'hold')

# Name -> length of one pass in seconds.
LENGTHS = {'stand': 3.2, 'walk': 1.0, 'run': 0.5, 'sit': 3.6, 'wave': 1.0, 'cheer': 0.8, 'shocked': 1.6, 'sad': 3.2, 'lift': 1.6}


def wave_of(t, times=1, shift=0.0):
    return math.sin(2 * math.pi * (t * times + shift))


def align(way):
    """The smallest turn that takes 'hanging down' to a direction."""
    way = np.array(way, float)
    way /= np.linalg.norm(way)
    down = np.array([0.0, -1, 0])
    axis, share = np.cross(down, way), float(np.dot(down, way))
    if share < -0.9999:
        return rotation(x=180)
    k = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
    return np.eye(3) + k + k @ k / (1 + share)


class Pose:
    def __init__(self):
        self.turns = {name: np.eye(3) for name in bones.BONES}
        self.moves = {name: np.zeros(3) for name in bones.BONES}

    def turn(self, bone, x=0.0, y=0.0, z=0.0):
        self.turns[bone] = rotation(x, y, z)

    def leg(self, side, foot_z, lift=0.0, pitch=0.0):
        """Bends a leg so that the foot stands at z, `lift` above the floor."""
        hips = self.moves['hips']
        down = bones.HIP_JOINT + hips[1] - bones.ANKLE - lift
        ahead = foot_z - hips[2]
        far = min(math.hypot(down, ahead), (THIGH + SHIN) * 0.9999)
        bend = math.acos((far**2 - THIGH**2 - SHIN**2) / (2 * THIGH * SHIN))
        thigh = math.atan2(ahead, down) + math.atan2(SHIN * math.sin(bend), THIGH + SHIN * math.cos(bend))
        thigh, bend = math.degrees(thigh), math.degrees(bend)
        self.turn('upper_leg' + side, x=-thigh)
        self.turn('lower_leg' + side, x=bend)
        self.turn('foot' + side, x=pitch + thigh - bend)

    def arm(self, side, forward=0.0, out=0.0, bend=0.0, turn=0.0):
        """Turns an arm from hanging: forward, out to the side, and the bend of the elbow."""
        sign = 1 if side == '.L' else -1
        self.turns['upper_arm' + side] = rotation(z=sign * out) @ rotation(x=-forward)
        self.turns['lower_arm' + side] = rotation(y=sign * turn) @ rotation(x=-bend)

    def reach(self, side, target, elbow, stretch=0.0):
        """Puts the hand to a point beside the resting body; the elbow points to `elbow`. The
        arm may be `stretch` longer, as arms in a cartoon."""
        sign = 1 if side == '.L' else -1
        flip = np.array([sign, 1, 1])
        shoulder = np.array([bones.SHOULDER_X, bones.SHOULDER, 0])
        way = np.array(target, float) - shoulder
        upper, fore = UPPER_ARM + stretch, FOREARM
        far = min(np.linalg.norm(way), (upper + fore) * 0.9999)
        way = way / np.linalg.norm(way)
        pole = np.array(elbow, float)
        pole = pole - way * np.dot(pole, way)
        pole /= np.linalg.norm(pole)
        along = (upper**2 - fore**2 + far**2) / (2 * far)
        aside = math.sqrt(max(upper**2 - along**2, 0))
        middle = way * along + pole * aside
        first, second = align(middle * flip), align((way * far - middle) * flip)
        self.turns['upper_arm' + side] = first
        self.turns['lower_arm' + side] = first.T @ second
        self.moves['lower_arm' + side] = np.array([0, -stretch, 0])

    def point(self, side, way):
        """Turns the hand so that what it holds points to a direction."""
        ahead = np.array(way, float) / np.linalg.norm(way)
        across = np.cross([0, 1, 0], ahead)
        across /= np.linalg.norm(across)
        turn = np.column_stack([across, np.cross(ahead, across), ahead])
        arm = self.turns['upper_arm' + side] @ self.turns['lower_arm' + side]
        self.turns['hand' + side] = arm.T @ turn


SIDES = ('.L', '.R')


def pose_of(name, t):
    """The pose of a movement at t from 0 to 1. 'sit_' makes it seated, 'host_' lets the left
    hand hold the microphone."""
    host = name.startswith('host_')
    name = name.removeprefix('host_')
    seated = name.startswith('sit')
    kind = name.removeprefix('sit_')
    pose = Pose()
    if seated:
        pose.moves['hips'] = SEATED.copy()
        for side in SIDES:
            pose.leg(side, 0.045)
    globals()[f'_{kind}'](pose, t, seated)
    if host:
        # The microphone in front of the mouth, moving a little as if speaking.
        pose.reach('.L', (0.135, 1.075 + 0.008 * wave_of(t), 0.335), (0.9, -1, -0.1))
        pose.point('.L', (-0.55, 0.75, -0.12))
    return pose


def _breathe(pose, t, strength=1.0):
    pose.turn('chest', x=1.6 * strength * wave_of(t))
    pose.turn('head', x=-1.2 * strength * wave_of(t, shift=-0.08), z=1.5 * strength * wave_of(t, shift=0.2))


def _stand(pose, t, _seated):
    pose.moves['hips'] = np.array([0, -0.006 + 0.004 * wave_of(t), 0])
    for side in SIDES:
        pose.leg(side, 0.0)
        pose.arm(side, forward=2 * wave_of(t), out=9 + 1.5 * wave_of(t), bend=14)
    _breathe(pose, t)


def _walk(pose, t, _seated):
    pose.moves['hips'] = np.array([0, -0.038 - 0.024 * math.cos(4 * math.pi * t), 0])
    step = WALK_SPEED * LENGTHS['walk'] / 4
    for side, shift in (('.L', 0.0), ('.R', 0.5)):
        phase = (t + shift) % 1
        if phase < 0.5:
            pose.leg(side, step * (1 - 4 * phase))
        else:
            swing = (phase - 0.5) * 2
            eased = swing - math.sin(2 * math.pi * swing) / (2 * math.pi) * 0.6
            pose.leg(side, step * (2 * eased - 1), 0.085 * math.sin(math.pi * swing), 16 * math.sin(2 * math.pi * swing))
        # The arms swing against the legs.
        pose.arm(side, forward=-26 * math.cos(2 * math.pi * (t + shift)), out=9, bend=24)
    pose.turn('spine', x=3, y=-5 * math.cos(2 * math.pi * t))
    pose.turn('chest', z=1.5 * wave_of(t))
    pose.turn('head', x=-2, y=4 * math.cos(2 * math.pi * t), z=-1.5 * wave_of(t))


def _run(pose, t, _seated):
    # Each foot is on the floor for a part of the pass; between them both are in the air.
    contact = 0.28
    half = RUN_SPEED * LENGTHS['run'] * contact / 2
    middle = 2 * math.pi * (2 * t - contact)
    pose.moves['hips'] = np.array([0, -0.045 - 0.040 * math.cos(middle), 0])
    for side, shift in (('.L', 0.0), ('.R', 0.5)):
        phase = (t + shift) % 1
        if phase < contact:
            pose.leg(side, half * (1 - 2 * phase / contact))
        else:
            swing = (phase - contact) / (1 - contact)
            eased = swing - math.sin(2 * math.pi * swing) / (2 * math.pi)
            pose.leg(side, half * (2 * eased - 1), 0.20 * math.sin(math.pi * swing) ** 0.8, 45 * math.sin(math.pi * swing) * (1 - swing) * 1.6)
        pose.arm(side, forward=10 - 42 * math.cos(2 * math.pi * (t + shift - contact / 2)), out=10, bend=82)
    pose.turn('spine', x=9, y=-8 * math.cos(2 * math.pi * (t - contact / 2)))
    pose.turn('head', x=-6, y=7 * math.cos(2 * math.pi * (t - contact / 2)))


def _sit(pose, t, _seated):
    for side in SIDES:
        pose.reach(side, (0.17, 0.73, 0.19), (1, 0.1, -0.7))
    pose.turn('spine', x=-3)
    _breathe(pose, t)


def _rest(pose, t, seated):
    (_sit if seated else _stand)(pose, t, seated)


def _wave(pose, t, seated):
    _rest(pose, t, seated)
    pose.turns['upper_arm.R'] = rotation(z=-128)
    pose.turns['lower_arm.R'] = rotation(z=-32 + 24 * wave_of(t, 2))
    pose.turn('hand.R', z=10 * wave_of(t, 2, -0.12))
    pose.turn('head', z=5 + 1.5 * wave_of(t), x=-2)
    pose.turn('chest', z=3)


def _cheer(pose, t, seated):
    jump = max(math.sin(2 * math.pi * t), 0)
    crouch = max(-math.sin(2 * math.pi * t), 0)
    if seated:
        pose.moves['hips'] = SEATED + np.array([0, 0.030 * jump, 0])
        for side in SIDES:
            pose.leg(side, 0.045)
    else:
        height = 0.13 * jump - 0.055 * crouch
        pose.moves['hips'] = np.array([0, height - 0.004, 0])
        for side in SIDES:
            pose.leg(side, 0.0, max(height, 0) * 0.85, 22 * jump)
    for side in SIDES:
        sign = 1 if side == '.L' else -1
        pose.turns['upper_arm' + side] = rotation(z=sign * (138 + 14 * wave_of(t)))
        pose.turns['lower_arm' + side] = rotation(z=sign * (26 - 20 * wave_of(t)))
    pose.turn('chest', x=-4)
    pose.turn('head', x=-6 + 4 * wave_of(t))


def _shocked(pose, t, seated):
    _rest(pose, t, seated)
    tremble = 0.004 * wave_of(t, 4)
    for side in SIDES:
        pose.reach(side, (0.272 + tremble, 1.235, 0.175), (0.8, -1, 0.2))
    pose.turn('spine', x=-5)
    pose.turn('head', x=-3, y=3 * wave_of(t), z=0)


def _sad(pose, t, seated):
    _rest(pose, t, seated)
    if not seated:
        for side in SIDES:
            pose.arm(side, forward=10, out=6, bend=6)
    pose.turn('spine', x=8)
    pose.turn('chest', x=9 + 1.2 * wave_of(t))
    pose.turn('head', x=13, y=6 * wave_of(t))


LIFTED = np.array([0, 1.76, 0.27])


def _lift(pose, t, seated):
    bounce = 0.5 + 0.5 * wave_of(t)
    if seated:
        pose.moves['hips'] = SEATED.copy()
    else:
        pose.moves['hips'] = np.array([0, -0.022 * (1 - bounce) - 0.004, 0])
        for side in SIDES:
            pose.leg(side, 0.0)
    place = LIFTED + np.array([0, 0.03 * bounce, 0])
    for side in SIDES:
        reach = np.linalg.norm(place + [0.085, 0, 0] - np.array([bones.SHOULDER_X, bones.SHOULDER, 0]))
        pose.reach(side, place + [0.085, 0, 0], (1, 0, 0), max(reach * 1.01 - UPPER_ARM - FOREARM, 0))
    pose.moves['hold'] = place - np.array(bones.BONES['hold'][1])
    pose.turn('head', x=-9)


def clips():
    """(name, length in seconds) of every clip."""
    names = list(LENGTHS)
    names += [f'sit_{kind}' for kind in ('wave', 'cheer', 'shocked', 'sad', 'lift')]
    names += [f'host_{kind}' for kind in ('stand', 'walk', 'run', 'sit', 'wave', 'sit_wave')]
    return [(name, LENGTHS[name.split('_')[-1]]) for name in names]
