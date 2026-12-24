import type { Shades } from '@/looks/museumNight/palette'
import type { Block, Point } from '@/rounds/moving/worldMap'
import { MUSEUM, OPAQUE } from './museum'

/** The light is made of squares this large, like the pixels of a big wall. */
export const CELL = 4

export type Light = Point & {
  kind: 'camera' | 'torch'
  /** Where it shines, in radians clockwise from the right. */
  angle: number
  reach: number
  halfAngle: number
  glow: number
}

// A little narrower than on the server (Light.java), so that nobody appears outside of what is drawn.
const NARROWER = 0.02
const SHORTER = 4

export function cameraLight({ x, y }: Point, angle: number): Light {
  return { kind: 'camera', x, y, angle, reach: 196 - SHORTER, halfAngle: 0.38 - NARROWER, glow: 0 }
}

/** The more guards, the smaller their torches. */
export function torchLight({ x, y }: Point, angle: number, guards: number): Light {
  return {
    kind: 'torch',
    x,
    y,
    angle,
    reach: Math.max(80, 160 - 20 * guards) - SHORTER,
    halfAngle: 0.5 - NARROWER,
    glow: 22,
  }
}

export function reaches(light: Light, x: number, y: number, blocks: Block[] = OPAQUE) {
  const byX = x - light.x
  const byY = y - light.y
  const distance = Math.sqrt(byX * byX + byY * byY)
  if (distance > light.reach) {
    return false
  }
  if (distance > light.glow) {
    const turned = Math.atan2(byY, byX) - light.angle
    if (Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned))) > light.halfAngle) {
      return false
    }
  }
  return !blocks.some((block) => isBetween(light, byX, byY, block))
}

/** Whether the straight way from there crosses the block. */
function isBetween({ x, y }: Point, byX: number, byY: number, block: Block) {
  const throughX = part(x, byX, block.x, block.x + block.width)
  const throughY = part(y, byY, block.y, block.y + block.height)
  return (
    throughX !== null &&
    throughY !== null &&
    Math.max(0, throughX[0], throughY[0]) < Math.min(1, throughX[1], throughY[1])
  )
}

function part(start: number, way: number, from: number, to: number): [number, number] | null {
  if (way === 0) {
    return start <= from || start >= to ? null : [0, 1]
  }
  const one = (from - start) / way
  const other = (to - start) / way
  return one < other ? [one, other] : [other, one]
}

// A wall is as bright as the floor at its foot, otherwise the pictures on it would never be lit.
const FACES: Block[] = [
  { x: 0, y: 0, width: MUSEUM.width, height: MUSEUM.edge.top },
  ...MUSEUM.walls.filter(({ width, height }) => width > height),
  ...MUSEUM.exhibits.filter(({ high }) => high).map(({ block }) => block),
]

function floorBelow(x: number, y: number) {
  const face = FACES.find(
    (each) => x >= each.x && x < each.x + each.width && y >= each.y && y < each.y + each.height,
  )
  return face ? face.y + face.height + CELL / 2 : y
}

const COLUMNS = MUSEUM.width / CELL
const ROWS = MUSEUM.height / CELL
const FLOOR_ROWS = Float32Array.from({ length: COLUMNS * ROWS }, (_, cell) =>
  floorBelow(((cell % COLUMNS) + 0.5) * CELL, (Math.floor(cell / COLUMNS) + 0.5) * CELL),
)

export const LIGHT_PICTURE = { width: COLUMNS, height: ROWS }

/** The night over the whole building, one point of the picture for every square of the light. */
export function paintLight(data: Uint8ClampedArray, lights: Light[], shades: Shades) {
  for (let at = 0; at < data.length; at += 4) {
    data.set(shades.night, at)
  }
  // A torch over the picture of a camera is what counts, so the torches come last.
  const cameras = lights.filter(({ kind }) => kind === 'camera')
  const torches = lights.filter(({ kind }) => kind === 'torch')
  for (const light of [...cameras, ...torches]) {
    paintOne(data, light, shades)
  }
}

function paintOne(data: Uint8ClampedArray, light: Light, shades: Shades) {
  const { x, y, reach, kind } = light
  const near = OPAQUE.filter(
    (block) =>
      block.x < x + reach &&
      block.x + block.width > x - reach &&
      block.y < y + reach &&
      block.y + block.height > y - reach,
  )
  const cells = (middle: number, most: number, more = 0) => [
    Math.max(0, Math.floor((middle - reach - more) / CELL)),
    Math.min(most - 1, Math.floor((middle + reach) / CELL)),
  ]
  const [firstColumn, lastColumn] = cells(x, COLUMNS)
  // The side of a wall lies above the floor that lights it.
  const [firstRow, lastRow] = cells(y, ROWS, MUSEUM.edge.top)
  for (let row = firstRow; row <= lastRow; row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      const cell = row * COLUMNS + column
      if (reaches(light, (column + 0.5) * CELL, FLOOR_ROWS[cell], near)) {
        data.set(shades[kind], cell * 4)
      }
    }
  }
}
