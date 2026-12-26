import type { Avatar, AvatarExtra, Team } from '@/generated/messages'
import type { AvatarMood } from '../AvatarFigure'
import { FIXED_COLOURS, HAIR_COLOURS, SKINS, TOP_COLOURS } from '../parts'
import {
  BODY_WIDTHS,
  bodyMask,
  hangingArms,
  liftingArms,
  raisedArms,
  shadowMask,
  topPattern,
} from './bodyMasks'
import { FACES } from './faces'
import { OUTLINE, pixelsOf, solid, type Mask, type Pixel } from './grid'
import { BEARD, FRECKLES, GLASS_FRAMES, HAIR_MASKS, HEAD, LEGS, SCARF, SUNGLASSES } from './masks'
import { LIFTING_ARM, robotLayers } from './robot'
import { shadeOf } from './shade'

export type PixelLayer = { testId: string; pixels: Pixel[] }
export type Run = { x: number; y: number; width: number; height: number; fill: string }
export type DrawnLayer = { testId: string; runs: Run[] }

const SCARF_COLOURS: Record<Team, string> = { RED: 'var(--team-red)', BLUE: 'var(--team-blue)' }

// Parts and colours come from the server; one this web does not know is simply not found, even if
// its name happens to be a property every object has.
function known<Value>(record: Record<string, Value>, key: string): Value | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined
}

function layer(testId: string, pixels: Pixel[]): PixelLayer {
  return { testId, pixels }
}

const has = (avatar: Avatar, extra: AvatarExtra) => avatar.extras.includes(extra)

// The pixels of a figure, layer by layer from back to front, each pixel with its colour role. The
// arms of a figure that lifts something reach above its head.
export function figureLayers(avatar: Avatar, mood: AvatarMood, lifting = false): PixelLayer[] {
  if (avatar.build === 'ROBOT') {
    return robotLayers(mood, lifting)
  }
  const width = known(BODY_WIDTHS, avatar.build) ?? BODY_WIDTHS.MEDIUM
  const hair = known(HAIR_MASKS, avatar.hair) ?? {}
  const face = pixelsOf(FACES[mood])
  const raised = mood === 'happy' && !lifting
  const arms = (masks: Mask[]) => masks.map((arm) => layer('avatar-arm', solid(arm)))
  const pattern = topPattern(avatar.top, width)
  const mouth = new Set(
    face.filter(({ role }) => role === 'M' || role === 'I').map(({ x, y }) => `${x},${y}`),
  )
  const lensRoom = new Set(face.map(({ x, y }) => `${x},${y}`))

  return [
    layer('avatar-shadow', pixelsOf(shadowMask(width))),
    ...(hair.behind ? [layer('avatar-hair', solid(hair.behind))] : []),
    ...LEGS.map((leg) => layer('avatar-foot', solid(leg))),
    ...(raised || lifting ? [] : arms(hangingArms(width, avatar.top))),
    layer('avatar-body', solid(bodyMask(width))),
    layer('avatar-top', pattern ? pixelsOf(pattern) : []),
    layer('avatar-scarf', solid(SCARF)),
    layer('avatar-head', solid(HEAD)),
    layer('avatar-face', face),
    ...(has(avatar, 'FRECKLES') ? [layer('avatar-extra-FRECKLES', pixelsOf(FRECKLES))] : []),
    ...(has(avatar, 'BEARD')
      ? [
          layer(
            'avatar-extra-BEARD',
            // The mouth of the face is cut out of the beard.
            solid({ ...BEARD, rows: cutOut(BEARD, mouth) }),
          ),
        ]
      : []),
    ...(hair.front ? [layer('avatar-hair', solid(hair.front))] : []),
    ...(has(avatar, 'GLASSES')
      ? [
          layer(
            'avatar-extra-GLASSES',
            // The lens leaves the eyes and brows of the face to be seen through it.
            GLASS_FRAMES.flatMap(pixelsOf).filter(
              ({ x, y, role }) => role === OUTLINE || !lensRoom.has(`${x},${y}`),
            ),
          ),
        ]
      : []),
    ...(has(avatar, 'SUNGLASSES') ? [layer('avatar-extra-SUNGLASSES', pixelsOf(SUNGLASSES))] : []),
    ...(raised ? arms(raisedArms(width, avatar.top)) : []),
    ...(lifting ? liftingArms(width, avatar.top).map((arm) => layer(LIFTING_ARM, solid(arm))) : []),
  ]
}

function cutOut({ x, y, rows }: Mask, holes: Set<string>) {
  return rows.map((row, line) =>
    [...row].map((role, column) => (holes.has(`${x + column},${y + line}`) ? '.' : role)).join(''),
  )
}

// The colour of each role for this figure. Unknown colours give no colour, and their pixels are
// left out of the drawing.
export function paletteOf(avatar: Avatar, team?: Team) {
  const top = known(TOP_COLOURS, avatar.topColour)?.hex
  const colours: Record<string, string | undefined> = {
    O: 'var(--figure-outline)',
    E: 'var(--figure-outline)',
    M: 'var(--figure-outline)',
    A: 'var(--figure-outline)',
    X: 'var(--figure-shadow)',
    S: known(SKINS, avatar.skin)?.hex,
    H: known(HAIR_COLOURS, avatar.hairColour)?.hex,
    T: top,
    C: avatar.topColour === 'WHITE' ? TOP_COLOURS.ROSE.hex : top,
    K: (team && known(SCARF_COLOURS, team)) ?? 'var(--gold)',
    D: FIXED_COLOURS.dungarees,
    P: FIXED_COLOURS.trousers,
    B: FIXED_COLOURS.shoes,
    W: FIXED_COLOURS.collar,
    Z: FIXED_COLOURS.topHat,
    Y: FIXED_COLOURS.hatBand,
    Q: FIXED_COLOURS.crown,
    J: FIXED_COLOURS.jewel,
    V: FIXED_COLOURS.headphones,
    N: FIXED_COLOURS.beanie,
    U: FIXED_COLOURS.beanieBrim,
    L: FIXED_COLOURS.glassLens,
    G: FIXED_COLOURS.sunglasses,
    R: FIXED_COLOURS.blush,
    I: FIXED_COLOURS.blush,
    F: FIXED_COLOURS.freckles,
    1: FIXED_COLOURS.robotMetal,
    2: FIXED_COLOURS.robotJoint,
    3: FIXED_COLOURS.robotVisor,
    4: FIXED_COLOURS.robotEyes,
  }
  return (role: string) =>
    role === role.toUpperCase() ? known(colours, role) : shadeOf(known(colours, role.toUpperCase()))
}

// Pixels of one colour next to each other in a row become one rectangle, and rectangles of the
// same place and width in the rows below grow into one taller rectangle.
export function runsOf(pixels: Pixel[], colourOf: (role: string) => string | undefined): Run[] {
  const fills = new Map<string, string>()
  for (const { x, y, role } of pixels) {
    const fill = colourOf(role)
    if (fill === undefined) {
      fills.delete(`${x},${y}`)
    } else {
      fills.set(`${x},${y}`, fill)
    }
  }
  const rows = new Map<number, [number, string][]>()
  for (const [place, fill] of fills) {
    const [x, y] = place.split(',').map(Number)
    rows.set(y, [...(rows.get(y) ?? []), [x, fill]])
  }
  const runs: Run[] = []
  const open = new Map<string, Run>()
  for (const y of [...rows.keys()].sort((a, b) => a - b)) {
    const cells = rows.get(y)!.sort(([a], [b]) => a - b)
    const inRow: Run[] = []
    for (const [x, fill] of cells) {
      const last = inRow.at(-1)
      if (last && last.x + last.width === x && last.fill === fill) {
        last.width += 1
      } else {
        inRow.push({ x, y, width: 1, height: 1, fill })
      }
    }
    for (const run of inRow) {
      const key = `${run.x},${run.width},${run.fill}`
      const above = open.get(key)
      if (above && above.y + above.height === y) {
        above.height += 1
      } else {
        open.set(key, run)
        runs.push(run)
      }
    }
  }
  return runs
}

export function pixelFigure(
  avatar: Avatar,
  mood: AvatarMood,
  team?: Team,
  lifting = false,
): DrawnLayer[] {
  const colourOf = paletteOf(avatar, team)
  return figureLayers(avatar, mood, lifting).map(({ testId, pixels }) => ({
    testId,
    runs: runsOf(pixels, colourOf),
  }))
}
