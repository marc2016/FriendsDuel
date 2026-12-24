import type { AlienKind, AlienPower } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { shade } from '@/looks/towerDefensePalette'

export type Art = {
  width: number
  height: number
  /** Draws around the middle of the lower edge; 0 and 1 are the two pictures of the walk. */
  draw: (paint: Paint, colour: string, picture: 0 | 1) => void
}

const INK = '#05030c'
const EYE = '#ffffff'
const CROWN = '#ffd23f'

function tones(colour: string) {
  return { light: shade(colour, 0.5), dark: shade(colour, -0.45) }
}

const crawler: Art = {
  width: 28,
  height: 20,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg += 1) {
        const x = side * (7 + leg * 2) - (side > 0 ? 0 : 2)
        const lifted = (picture + leg) % 2
        paint(x, -7 + leg * 2 - lifted, 2, 7 - leg * 2, INK)
        paint(x, -6 + leg * 2 - lifted, 1, 4 - leg, dark)
      }
    }
    paint(-8, -13, 16, 10, INK)
    paint(-6, -15, 12, 13, INK)
    paint(-7, -12, 14, 7, colour)
    paint(-5, -14, 10, 3, light)
    paint(-6, -5, 12, 2, dark)
    for (const eye of [-5, 1]) {
      paint(eye, -11, 4, 4, EYE)
      paint(eye === -5 ? -3 : 1, -9, 2, 2, INK)
    }
    for (const feeler of [-6, 4]) {
      paint(feeler, -18, 2, 4, INK)
      paint(feeler, -19, 2, 2, light)
    }
  },
}

const slime: Art = {
  width: 28,
  height: 22,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    paint(-13, -9, 26, 9, INK)
    paint(-11, -16 + picture, 22, 16 - picture, INK)
    paint(-7, -20 + picture, 14, 6, INK)
    paint(-12, -8, 24, 6, dark)
    paint(-10, -15 + picture, 20, 10, colour)
    paint(-6, -19 + picture, 12, 5, colour)
    paint(-5, -18 + picture, 5, 2, light)
    paint(-9, -13 + picture, 2, 5, light)
    paint(-4, -14 + picture, 8, 8, EYE)
    paint(-1, -11 + picture, 4, 4, INK)
    for (const [x, width] of [
      [-11, 4],
      [-2, 5],
      [7, 4],
    ]) {
      paint(x, -2, width, 2, colour)
    }
    paint(6, -9, 2, 2, light)
    paint(-8, -6, 2, 2, light)
  },
}

const drop: Art = {
  width: 16,
  height: 14,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    paint(-7, -6, 14, 6, INK)
    paint(-5, -11 + picture, 10, 8, INK)
    paint(-6, -5, 12, 3, dark)
    paint(-4, -10 + picture, 8, 6, colour)
    paint(-3, -9 + picture, 2, 2, light)
    paint(-1, -8 + picture, 4, 4, EYE)
    paint(1, -7 + picture, 2, 2, INK)
  },
}

const saucer: Art = {
  width: 34,
  height: 28,
  draw(paint, colour, picture) {
    const { light } = tones(colour)
    const y = -6 + picture * 2
    paint(-16, -10 + y, 32, 7, INK)
    paint(-12, -12 + y, 24, 11, INK)
    paint(-7, -19 + y, 14, 9, INK)
    paint(-6, -18 + y, 12, 8, '#7ae8ff')
    paint(-4, -17 + y, 3, 3, '#e8ffff')
    paint(-2, -15 + y, 5, 5, colour)
    paint(-1, -13 + y, 1, 2, INK)
    paint(2, -13 + y, 1, 2, INK)
    paint(-15, -9 + y, 30, 4, '#9a92c6')
    paint(-11, -11 + y, 22, 2, '#d8d3f0')
    paint(-11, -5 + y, 22, 3, '#5c5490')
    for (let lamp = 0; lamp < 4; lamp += 1) {
      paint(-12 + lamp * 6, -8 + y, 3, 2, (lamp + picture) % 2 ? colour : light)
    }
    paint(-4, -2 + y, 8, 2, light)
  },
}

const brute: Art = {
  width: 42,
  height: 34,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    paint(-17, -24, 34, 20, INK)
    paint(-13, -31, 26, 30, INK)
    paint(-20, -20, 5, 14, INK)
    paint(15, -20, 5, 14, INK)
    paint(-19, -19, 4, 11, dark)
    paint(15, -19, 4, 11, dark)
    paint(-15, -23, 30, 17, colour)
    paint(-11, -29, 22, 8, colour)
    paint(-9, -28, 18, 2, light)
    paint(-13, -21, 2, 10, light)
    paint(-15, -9, 30, 3, dark)
    for (const [eye, pupil] of [
      [-9, -7],
      [4, 5],
    ]) {
      paint(eye, -24, 5, 6, '#ffe14a')
      paint(pupil, -22, 2, 3, INK)
    }
    paint(-9, -14, 18, 5, INK)
    for (let tooth = 0; tooth < 4; tooth += 1) {
      paint(-8 + tooth * 5, -14, 2, 2, EYE)
    }
    paint(-12, -6, 8, 6 - picture, INK)
    paint(4, -6, 8, 5 + picture, INK)
    paint(-11, -6, 6, 4, dark)
    paint(5, -6, 6, 4, dark)
    for (const horn of [-13, 9]) {
      paint(horn, -33, 4, 5, INK)
      paint(horn + 1, -32, 2, 4, light)
    }
  },
}

const ghost: Art = {
  width: 28,
  height: 30,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    const y = -3 - picture
    paint(-11, -18 + y, 22, 17, INK)
    paint(-8, -23 + y, 16, 6, INK)
    paint(-10, -17 + y, 20, 15, colour)
    paint(-7, -22 + y, 14, 6, colour)
    paint(-6, -21 + y, 8, 2, light)
    paint(-9, -16 + y, 2, 9, light)
    paint(7, -15 + y, 3, 13, dark)
    for (const eye of [-6, 2]) {
      paint(eye, -15 + y, 4, 6, INK)
      paint(eye + 1, -14 + y, 2, 2, EYE)
    }
    paint(-2, -7 + y, 4, 3, INK)
    for (const [x, long] of [
      [-10, 2],
      [-3, 3],
      [4, 2],
    ]) {
      paint(x - 1, -3 + y, 7, long + 1 + picture, INK)
      paint(x, -3 + y, 5, long + picture, colour)
    }
  },
}

const queen: Art = {
  width: 46,
  height: 44,
  draw(paint, colour, picture) {
    const { light, dark } = tones(colour)
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg += 1) {
        const x = side * (12 + leg * 4) - (side > 0 ? 0 : 3)
        const lifted = (picture + leg) % 2
        paint(x, -10 + leg - lifted, 3, 10 - leg, INK)
        paint(x + 1, -9 + leg - lifted, 1, 7 - leg, dark)
      }
    }
    paint(-17, -18, 34, 15, INK)
    paint(-14, -22, 28, 21, INK)
    paint(-10, -32, 20, 14, INK)
    paint(-16, -17, 32, 12, dark)
    paint(-13, -21, 26, 16, colour)
    for (const egg of [-11, -3, 5]) {
      paint(egg, -10, 6, 6, INK)
      paint(egg + 1, -10 + picture, 4, 4, light)
    }
    paint(-9, -31, 18, 13, colour)
    paint(-7, -30, 10, 2, light)
    for (const eye of [-7, 3]) {
      paint(eye, -26, 5, 5, EYE)
      paint(eye === -7 ? -4 : 3, -24, 2, 3, INK)
    }
    paint(-3, -20, 6, 2, INK)
    paint(-9, -38, 18, 7, INK)
    paint(-8, -34, 16, 3, CROWN)
    for (const tip of [-8, -1, 6]) {
      paint(tip, -37, 2, 3, CROWN)
    }
  },
}

/** Double arrows, for the turbo. */
const turbo: Art = {
  width: 28,
  height: 24,
  draw(paint, colour) {
    for (const [back, fill] of [
      [2, INK],
      [0, CROWN],
    ] as const) {
      for (const start of [-12, 0]) {
        for (let row = 0; row < 9; row += 1) {
          const x = start + (row < 5 ? row : 8 - row) * 2
          paint(x - back / 2, -22 + row * 2 - back / 2, 5 + back, 2 + back, fill)
        }
      }
    }
    paint(-13, -2, 26, 2, colour)
  },
}

/** A laser with sparks, for the jam. */
const jam: Art = {
  width: 32,
  height: 24,
  draw(paint, colour) {
    paint(-15, -14, 26, 8, INK)
    paint(-13, -9, 8, 8, INK)
    paint(-14, -13, 24, 5, '#9a92c6')
    paint(-12, -8, 6, 6, '#5c5490')
    paint(6, -13, 4, 5, colour)
    for (const [x, y, width, height] of [
      [0, -23, 8, 5],
      [-3, -18, 8, 5],
      [-1, -14, 9, 4],
      [1, -10, 6, 5],
      [-1, -6, 5, 5],
    ]) {
      paint(x - 1, y - 1, width + 2, height + 2, INK)
    }
    for (const [x, y, width, height] of [
      [0, -23, 8, 5],
      [-3, -18, 8, 5],
      [-1, -14, 9, 4],
      [1, -10, 6, 5],
      [-1, -6, 5, 5],
    ]) {
      paint(x, y, width, height, CROWN)
    }
  },
}

export const POWER_ART: Record<AlienPower, Art> = { TURBO: turbo, STOERUNG: jam }

/** The money of the attackers. */
export const CRYSTAL: Art = {
  width: 16,
  height: 18,
  draw(paint) {
    paint(-4, -18, 8, 18, INK)
    paint(-6, -16, 12, 13, INK)
    paint(-8, -13, 16, 7, INK)
    paint(-3, -17, 6, 16, '#3fe0e8')
    paint(-5, -15, 10, 11, '#3fe0e8')
    paint(-7, -12, 14, 5, '#3fe0e8')
    paint(-3, -16, 3, 8, '#c9fbff')
    paint(-5, -12, 2, 4, '#c9fbff')
    paint(2, -10, 3, 5, '#1c8fa8')
    paint(-1, -5, 3, 3, '#1c8fa8')
  },
}

export const ALIEN_ART: Record<AlienKind, Art> = {
  KRABBLER: crawler,
  GLIBBER: slime,
  FLITZER: saucer,
  BROCKEN: brute,
  GEIST: ghost,
  KOENIGIN: queen,
  TROPFEN: drop,
}

/** How high above the ground the middle of its body is, where a laser goes. */
export function bodyHeight(radius: number) {
  return radius * 0.8
}
