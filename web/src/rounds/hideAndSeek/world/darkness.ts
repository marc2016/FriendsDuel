import type { Point } from '@/rounds/moving/worldMap'

/** The light is made of squares this large, like the pixels of a big wall. */
export const CELL = 4

// The server only sends what lies in this light and its soft rim, see Torch.java.
export const GLOW = 34
export const REACH = 142
export const HALF_ANGLE = 0.42
const RIM = 22

export type Torch = Point & { angle: number }

// How bright a place is, from 0 (dark) to 3 (lit): a little around the walker and a cone ahead.
export function brightness(x: number, y: number, torches: Torch[]) {
  let brightest = 0
  for (const torch of torches) {
    const byX = x - torch.x
    const byY = y - torch.y
    const distance = Math.sqrt(byX * byX + byY * byY)
    if (distance > REACH + RIM) {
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

// Red, green, blue and opacity of the darkness for each brightness: for the seekers and the TV, and
// for the hiders, who still have to find their way.
export const SHADES = {
  night: [
    [8, 4, 26, 222],
    [8, 4, 26, 168],
    [8, 4, 26, 90],
    [255, 236, 150, 36],
  ],
  dusk: [
    [8, 4, 26, 128],
    [8, 4, 26, 100],
    [8, 4, 26, 60],
    [255, 236, 150, 36],
  ],
}

/** The darkness over the whole world, one point of the picture for every square of the light. */
export function paintDarkness(
  picture: { width: number; height: number; data: Uint8ClampedArray },
  torches: Torch[],
  shades: number[][],
) {
  for (let at = 0; at < picture.data.length; at += 4) {
    picture.data.set(shades[0], at)
  }
  for (const torch of torches) {
    const reach = REACH + RIM
    const lastRow = Math.min(picture.height - 1, Math.floor((torch.y + reach) / CELL))
    const lastColumn = Math.min(picture.width - 1, Math.floor((torch.x + reach) / CELL))
    for (let row = Math.max(0, Math.floor((torch.y - reach) / CELL)); row <= lastRow; row += 1) {
      const firstColumn = Math.max(0, Math.floor((torch.x - reach) / CELL))
      for (let column = firstColumn; column <= lastColumn; column += 1) {
        const lit = brightness((column + 0.5) * CELL, (row + 0.5) * CELL, torches)
        picture.data.set(shades[lit], (row * picture.width + column) * 4)
      }
    }
  }
}
