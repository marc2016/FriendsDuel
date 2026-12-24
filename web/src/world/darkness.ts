import type { Point } from './link'

/** The light is made of squares this large, like the pixels of a big wall. */
export const CELL = 4

const GLOW = 34
const REACH = 142
const HALF_ANGLE = 0.42

export type Torch = Point & { angle: number }

// How bright a place is, from 0 (dark) to 3 (lit): a little around the walker and a cone ahead.
export function brightness(x: number, y: number, torches: Torch[]) {
  let brightest = 0
  for (const torch of torches) {
    const byX = x - torch.x
    const byY = y - torch.y
    const distance = Math.sqrt(byX * byX + byY * byY)
    if (distance > REACH + 22) {
      continue
    }
    const glow = distance < GLOW ? 3 : distance < GLOW + 10 ? 2 : distance < GLOW + 18 ? 1 : 0
    const turned = Math.atan2(byY, byX) - torch.angle
    const off = Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned)))
    const ahead = distance < REACH ? 3 : distance < REACH + 12 ? 2 : 1
    const inCone =
      off < HALF_ANGLE ? 3 : off < HALF_ANGLE + 0.07 ? 2 : off < HALF_ANGLE + 0.14 ? 1 : 0
    brightest = Math.max(brightest, glow, Math.min(ahead, inCone))
  }
  return brightest
}

// Red, green, blue and opacity of the darkness for each brightness.
export const SHADES = [
  [8, 4, 26, 222],
  [8, 4, 26, 168],
  [8, 4, 26, 90],
  [255, 236, 150, 36],
]
