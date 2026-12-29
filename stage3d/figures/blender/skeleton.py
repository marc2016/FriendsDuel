"""The one skeleton of all figures: bone name -> (parent, position). Every bone has the axes of
the world, so a pose is plain angles and a build can move single bones (see figure.gd)."""

HIP_JOINT, KNEE, ANKLE = 0.66, 0.43, 0.08
SHOULDER_X, SHOULDER, ELBOW, WRIST = 0.205, 1.045, 0.83, 0.64
HIP_X = 0.095
HIPS, SPINE, CHEST, NECK, HEAD = 0.70, 0.78, 0.93, 1.10, 1.14

BONES = {
    'root': (None, (0, 0, 0)),
    'hips': ('root', (0, HIPS, 0)),
    'spine': ('hips', (0, SPINE, 0)),
    'chest': ('spine', (0, CHEST, 0)),
    'neck': ('chest', (0, NECK, 0)),
    'head': ('neck', (0, HEAD, 0)),
    'hold': ('chest', (0, 1.0, 0.3)),
}
for side, sign in (('.L', 1), ('.R', -1)):
    BONES['shoulder' + side] = ('chest', (sign * SHOULDER_X, SHOULDER, 0))
    BONES['upper_arm' + side] = ('shoulder' + side, (sign * SHOULDER_X, SHOULDER, 0))
    BONES['lower_arm' + side] = ('upper_arm' + side, (sign * SHOULDER_X, ELBOW, 0))
    BONES['hand' + side] = ('lower_arm' + side, (sign * SHOULDER_X, WRIST, 0))
    BONES['upper_leg' + side] = ('hips', (sign * HIP_X, HIP_JOINT, 0))
    BONES['lower_leg' + side] = ('upper_leg' + side, (sign * HIP_X, KNEE, 0))
    BONES['foot' + side] = ('lower_leg' + side, (sign * HIP_X, ANKLE, 0))


def between(low_bone, high_bone, height, soft):
    """Weights that pass from one bone to the next within `soft` around a height."""

    def weights(point):
        share = min(max((point[1] - height) / (2 * soft) + 0.5, 0), 1)
        share = share * share * (3 - 2 * share)
        return {bone: w for bone, w in ((low_bone, 1 - share), (high_bone, share)) if w > 0}

    return weights


def trunk(point):
    """Weights of the upper body."""
    if point[1] < (SPINE + CHEST) / 2:
        return between('hips', 'spine', SPINE - 0.02, 0.06)(point)
    return between('spine', 'chest', CHEST, 0.06)(point)


def arm(point):
    if point[1] < (ELBOW + WRIST) / 2:
        return between('hand.L', 'lower_arm.L', WRIST, 0.015)(point)
    return between('lower_arm.L', 'upper_arm.L', ELBOW, 0.04)(point)


def leg(point):
    return between('lower_leg.L', 'upper_leg.L', KNEE, 0.05)(point)
