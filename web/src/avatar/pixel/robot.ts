import type { AvatarMood } from '../AvatarFigure'
import { mirrored, pixelsOf, rectangle, solid, type Mask, type Pixel } from './grid'
import { shadowMask } from './bodyMasks'

// The figure of a bot: a small robot with antenna and visor, only rectangles like every figure.
// Its antenna tip and chest panel take the colour of its team. Roles: 1 metal, 2 joints and
// darker metal, 3 visor, 4 eyes, K team colour.
/** Arms that lift something are drawn last, so that the hands lie over it. */
export const LIFTING_ARM = 'avatar-lifting-arm'

type RobotLayer = { testId: string; pixels: Pixel[] }

// Antenna parts are too thin for an automatic outline, so they name theirs.
const ANTENNA_TIP: Mask = { x: 13, y: 0, rows: ['.OOOO.', 'OKKKKO', 'OKKKKO', '.OOOO.'] }
const ANTENNA_STEM: Mask = { x: 14, y: 4, rows: ['O22O'] }
const HEAD = rectangle(8, 5, 16, 14, '1')
const VISOR = rectangle(10, 9, 12, 6, '3')
const NECK = rectangle(13, 19, 6, 2, '2')
const BODY = rectangle(9, 21, 14, 15, '1')
const CHEST = rectangle(13, 25, 6, 5, 'K')
const BOLTS: Mask = { x: 11, y: 32, rows: ['22........22'] }
const LEFT_LEG: Mask = { x: 11, y: 36, rows: ['2222', '2222', '2222', '11111', '11111', '11111'] }
const LEFT_ARM_HANGING = rectangle(6, 22, 3, 11, '2')
const LEFT_HAND_HANGING = rectangle(5, 33, 4, 2, '1')
const LEFT_ARM_RAISED = rectangle(5, 12, 3, 10, '2')
const LEFT_HAND_RAISED = rectangle(4, 10, 4, 2, '1')

const LEFT_ARM_LIFTING = rectangle(5, 3, 3, 19, '2')
const LEFT_HAND_LIFTING = rectangle(4, 0, 7, 4, '1')

const EYES: Record<AvatarMood, Mask> = {
  idle: { x: 12, y: 11, rows: ['44....44', '44....44'] },
  happy: { x: 12, y: 11, rows: ['.44..44.', '4..44..4'] },
  shocked: { x: 11, y: 10, rows: ['444..444', '4.4..4.4', '444..444'] },
  sad: { x: 12, y: 12, rows: ['44....44', '.4....4.'] },
}

function both(mask: Mask) {
  return [mask, mirrored(mask)]
}

export function robotLayers(mood: AvatarMood, lifting = false): RobotLayer[] {
  const happy = mood === 'happy'
  const arms = happy
    ? [...both(LEFT_ARM_RAISED), ...both(LEFT_HAND_RAISED)]
    : [...both(LEFT_ARM_HANGING), ...both(LEFT_HAND_HANGING)]
  const lifted = lifting ? [...both(LEFT_ARM_LIFTING), ...both(LEFT_HAND_LIFTING)] : []
  return [
    { testId: 'avatar-shadow', pixels: pixelsOf(shadowMask(14)) },
    { testId: 'avatar-antenna', pixels: [...pixelsOf(ANTENNA_STEM), ...pixelsOf(ANTENNA_TIP)] },
    ...both(LEFT_LEG).map((leg) => ({ testId: 'avatar-foot', pixels: solid(leg) })),
    ...(lifting ? [] : arms).map((arm) => ({ testId: 'avatar-arm', pixels: solid(arm) })),
    { testId: 'avatar-body', pixels: solid(BODY) },
    { testId: 'avatar-chest', pixels: [...solid(CHEST), ...pixelsOf(BOLTS)] },
    { testId: 'avatar-neck', pixels: solid(NECK) },
    { testId: 'avatar-head', pixels: solid(HEAD) },
    { testId: 'avatar-face', pixels: [...solid(VISOR), ...pixelsOf(EYES[mood])] },
    ...lifted.map((arm) => ({ testId: LIFTING_ARM, pixels: solid(arm) })),
  ]
}
