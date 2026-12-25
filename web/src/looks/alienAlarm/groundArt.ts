import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { shade } from '@/looks/towerDefensePalette'

const INK = '#05030c'
const CRATERS = [
  [70, 70, 26],
  [410, 62, 20],
  [394, 300, 28],
  [64, 290, 18],
  [150, 40, 12],
  [330, 330, 12],
  [452, 190, 14],
  [24, 180, 12],
]
const CRYSTALS: [number, number, string][] = [
  [120, 122, '#3ad0ff'],
  [366, 132, '#c060ff'],
  [136, 316, '#c060ff'],
  [338, 56, '#3ad0ff'],
  [438, 254, '#3ad0ff'],
  [40, 234, '#c060ff'],
]
const NIGHT_CELL = 4
const HALF_WIDTH = 92
const HALF_HEIGHT = 68
const CORNER = 34

type Size = { width: number; height: number }
type Middle = { x: number; y: number }

function ellipse(paint: Paint, x: number, y: number, rx: number, ry: number, colour: string) {
  for (let row = -Math.round(ry); row < ry; row += 2) {
    const half = Math.floor((Math.sqrt(Math.max(0, 1 - ((row + 1) / ry) ** 2)) * rx) / 2) * 2
    paint(Math.round(x - half), Math.round(y) + row, half * 2, 2, colour)
  }
}

function octagon(paint: Paint, { x, y }: Middle, halfWidth: number, inset: number, colour: string) {
  const rx = halfWidth + 2 - inset
  const ry = HALF_HEIGHT + 2 - inset
  for (let row = -ry; row < ry; row += 2) {
    const cut = Math.max(0, Math.abs(row + 1) - (ry - CORNER))
    paint(x - rx + cut, y + row, (rx - cut) * 2, 2, colour)
  }
}

/**
 * The moon with craters, crystals and a wreck, dark towards the edge, and the station on it.
 *
 * @param spread how much wider than `size` it is painted, with everything on it in its own shape
 */
export function drawMoon(paint: Paint, size: Size, ruledMiddle: Middle, spread = 1) {
  const { height } = size
  const width = Math.round(size.width * spread)
  const across = (x: number) => Math.round(x * spread)
  const middle = { x: across(ruledMiddle.x), y: ruledMiddle.y }
  let seed = 31
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const cell = (length: number) => Math.floor(length / 4) * 4
  paint(0, 0, width, height, '#1a1a38')
  for (let spot = 0; spot < 150 * spread; spot += 1) {
    const [x, y, long, high] = [chance(), chance(), chance(), chance()]
    const colour = chance() < 0.5 ? '#20204a' : '#151530'
    paint(cell(x * width), cell(y * height), cell(12 + long * 30), cell(4 + high * 8), colour)
  }
  for (let stone = 0; stone < 150 * spread; stone += 1) {
    const [x, y] = [chance(), chance()]
    const colour = chance() < 0.4 ? '#3a3a6a' : '#0f0f24'
    paint(Math.floor(x * (width - 2)), Math.floor(y * (height - 2)), 2, 2, colour)
  }
  CRATERS.forEach(([ruledX, y, radius], number) => {
    const x = across(ruledX)
    const flat = radius * 0.62
    ellipse(paint, x, y, radius + 4, flat + 4, '#34346a')
    ellipse(paint, x, y + 2, radius + 2, flat + 2, '#0e0e22')
    ellipse(paint, x, y, radius, flat, '#090918')
    if (number % 3 === 0) {
      ellipse(paint, x, y + 4, radius - 6, flat - 7, '#0f5a4a')
      ellipse(paint, x - 3, y + 4, radius - 13, flat - 11, '#1fae7a')
      paint(x - 8, y + 1, 5, 2, '#9affd0')
    }
  })
  drawWreck(paint, across(218) - 22)
  for (const [x, y, colour] of CRYSTALS) {
    drawCrystal(paint, across(x), y, colour)
  }
  for (let y = 0; y < height; y += NIGHT_CELL) {
    for (let x = 0; x < width; x += NIGHT_CELL) {
      const far = Math.hypot((x + 2 - middle.x) / (1.25 * spread), y + 2 - middle.y)
      const night = far < 92 ? 0.1 : far < 110 ? 0.24 : far < 134 ? 0.36 : 0.46
      paint(x, y, NIGHT_CELL, NIGHT_CELL, `rgba(3, 2, 14, ${night})`)
    }
  }
  drawStation(paint, middle, spread)
}

function drawCrystal(paint: Paint, x: number, y: number, colour: string) {
  for (const [beside, high, wide] of [
    [-8, 16, 6],
    [-1, 26, 8],
    [7, 12, 5],
  ]) {
    paint(x + beside - 1, y - high - 1, wide + 2, high + 2, INK)
    paint(x + beside, y - high, wide, high, shade(colour, -0.35))
    paint(x + beside, y - high, Math.floor(wide / 2), high, colour)
    paint(x + beside + 1, y - high + 1, 1, high - 4, shade(colour, 0.6))
  }
}

function drawWreck(paint: Paint, left: number) {
  const parts: [number, number, number, number, string][] = [
    [0, 0, 44, 14, INK],
    [2, 2, 40, 10, '#5a5a80'],
    [2, 2, 40, 3, '#8a8ab0'],
    [30, -6, 16, 10, INK],
    [32, -4, 12, 7, '#2a6a8a'],
    [8, -10, 8, 12, INK],
    [10, -8, 4, 10, '#8a1428'],
    [18, 5, 3, 3, '#ffa12e'],
    [-8, 6, 8, 4, INK],
  ]
  for (const [x, y, width, height, colour] of parts) {
    paint(left + x, 40 + y, width, height, colour)
  }
}

function drawStation(paint: Paint, middle: Middle, spread: number) {
  const { x, y } = middle
  const halfWidth = Math.round((HALF_WIDTH * spread) / 2) * 2
  const foot = halfWidth - 8
  const plate = (at: Middle, inset: number, colour: string) =>
    octagon(paint, at, halfWidth, inset, colour)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      paint(x + side * foot - 8, y + end * 46 - 4, 16, 16, INK)
      paint(x + side * foot - 6, y + end * 46 - 2, 12, 10, '#5c5490')
      paint(x + side * foot - 6, y + end * 46 - 2, 12, 2, '#9a92c6')
    }
  }
  plate({ x, y: y + 8 }, 0, INK)
  plate({ x, y: y + 6 }, 2, '#2a2450')
  plate(middle, 2, INK)
  plate(middle, 4, '#8a80a8')
  plate(middle, 8, '#3a3464')
  plate(middle, 12, '#464074')
  const lines = Math.floor((halfWidth - 14) / 24)
  for (let line = -lines; line <= lines; line += 1) {
    paint(x + line * 24, y - 56, 2, 112, '#38325e')
  }
  for (let line = -1; line <= 1; line += 1) {
    paint(x - halfWidth + 12, y + line * 30, (halfWidth - 12) * 2, 2, '#38325e')
  }
}

export const REACTOR = { width: 36, height: 60, coreHeight: 40 }

/** The empty reactor; the energy in it is drawn anew whenever it changes. */
export function drawReactor(paint: Paint) {
  paint(-16, -10, 32, 10, INK)
  paint(-14, -9, 28, 7, '#8a80a8')
  paint(-11, -52, 22, 42, INK)
  paint(-9, -50, 18, 40, '#1a2a38')
  paint(-13, -56, 26, 6, INK)
  paint(-11, -55, 22, 3, '#d8d3f0')
}

export const GUN = { width: 36, height: 14, grip: { x: 11, y: 7 } }

/** The laser, pointing to the right, from its upper left corner. */
export function drawGun(paint: Paint, laser: string) {
  paint(0, 3, 24, 9, INK)
  paint(22, 4, 13, 6, INK)
  paint(1, 5, 5, 6, '#8a1428')
  paint(7, 4, 15, 6, '#5c5490')
  paint(8, 4, 12, 2, '#d8d3f0')
  paint(10, 1, 7, 3, INK)
  paint(11, 2, 5, 1, '#3fffb0')
  paint(12, 11, 4, 3, INK)
  paint(22, 6, 10, 2, '#9a92c6')
  paint(31, 5, 3, 4, laser)
}

export const GATE = { width: 28, height: 28 }

export function drawGate(paint: Paint, colour: string, picture: 0 | 1) {
  paint(-10, -26, 20, 24, colour)
  paint(-12, -22, 24, 16, colour)
  paint(-8, -23, 16, 18, INK)
  paint(-4 - picture, -19 - picture, 8 + picture * 2, 10 + picture * 2, shade(colour, -0.3))
  paint(-2, -16, 4, 4, '#ffffff')
}

/** A soft glow, brighter towards the middle; tinted in the colour of its alien. */
export function drawGlow(paint: Paint) {
  for (const [rx, ry] of [
    [24, 10],
    [20, 16],
    [14, 20],
    [8, 23],
  ]) {
    paint(-rx, -24 - ry, rx * 2, ry * 2, 'rgba(255, 255, 255, 0.09)')
  }
}
