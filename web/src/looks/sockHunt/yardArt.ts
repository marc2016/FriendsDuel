import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { shade } from '@/looks/towerDefensePalette'

const INK = '#05030c'
const WOOD = '#e8b878'
const ROPE = '#3a3560'
const PAPER = '#f4f0ff'
const LIT = '#ffe9a0'
/** The far roofs: where they are, how wide and high, and their colour. */
export const ROOFS: [number, number, number, string][] = [
  [0, 54, 70, '#8a9cc8'],
  [54, 40, 92, '#7c8fc0'],
  [94, 60, 64, '#8a9cc8'],
  [154, 46, 84, '#7486b8'],
  [200, 70, 60, '#8a9cc8'],
  [270, 44, 90, '#7c8fc0'],
  [314, 64, 68, '#8a9cc8'],
  [378, 50, 94, '#7486b8'],
  [428, 52, 72, '#8a9cc8'],
]
const FAR_FOOT = 200
const HEDGE_FOOT = 280
/** How wide the houses on both sides are; the washing lines hang between them. */
export const HOUSE = 88
const LINE_FROM = 88
const LINE_TO = 392

type Laundry = [x: number, colour: string, width: number, height: number]

/** The two washing lines: how high they hang and how far they sag. */
export const LINES = [
  { y: 112, sag: 14 },
  { y: 176, sag: 16 },
] as const

/** The laundry on each line before the hunt is over. */
export const LAUNDRY: Laundry[][] = [
  [
    [110, PAPER, 34, 32],
    [196, '#ffb84a', 26, 28],
    [232, '#7ad0c0', 26, 28],
  ],
  [
    [150, '#c89aff', 30, 30],
    [286, '#ff9aaa', 44, 26],
  ],
]

/** The height of a washing line at this place. */
export function lineAt({ y, sag }: { y: number; sag: number }, x: number) {
  return y + Math.round(Math.sin(((x - LINE_FROM) / (LINE_TO - LINE_FROM)) * Math.PI) * sag)
}

function drawSky(paint: Paint, spread: number) {
  const bands = ['#4fa8e8', '#66b6ee', '#7dc4f2', '#96d1f5', '#b0ddf6', '#cbe8f4']
  bands.forEach((colour, band) => paint(0, band * 32, 480 * spread, 33, colour))
  for (const [ruledX, y, width] of [
    [40, 40, 64],
    [214, 24, 52],
    [376, 46, 70],
  ]) {
    const x = Math.round(ruledX * spread)
    paint(x, y, width, 8, '#ffffff')
    paint(x + 8, y - 6, width - 22, 8, '#ffffff')
    paint(x + 4, y + 6, width - 4, 3, '#d4e8f8')
  }
}

function drawRoofs(paint: Paint, spread: number) {
  for (const [ruledX, ruledWidth, height, colour] of ROOFS) {
    const x = Math.round(ruledX * spread)
    const width = Math.round((ruledX + ruledWidth) * spread) - x
    paint(x, FAR_FOOT - height, width, height + 64, colour)
    paint(x, FAR_FOOT - height, width, 3, shade(colour, 0.3))
    for (let column = 8; column < width - 8; column += 12) {
      for (let row = 12; row < height + 44; row += 14) {
        const lit = (column + row) % 5 === 0
        paint(x + column, FAR_FOOT - height + row, 5, 7, lit ? LIT : '#5f72a8')
      }
    }
  }
}

function drawWindow(paint: Paint, x: number, y: number) {
  paint(x, y, 24, 34, INK)
  paint(x + 2, y + 2, 20, 30, PAPER)
  paint(x + 4, y + 4, 7, 26, '#5fb0e0')
  paint(x + 13, y + 4, 7, 26, '#5fb0e0')
  paint(x + 4, y + 4, 7, 5, '#b8e4ff')
  paint(x - 3, y + 34, 30, 6, INK)
  paint(x - 2, y + 35, 28, 4, '#d8c8a8')
  for (let flower = 0; flower < 4; flower += 1) {
    paint(x + 1 + flower * 6, y + 29, 4, 6, '#2f9a4f')
    paint(x + 1 + flower * 6, y + 27, 3, 3, flower % 2 ? '#ffd23f' : '#ff4a5e')
  }
}

function drawHouse(paint: Paint, x: number, colour: string, right: boolean) {
  const width = HOUSE
  const eaves = right ? 6 : 0
  paint(x, 92, width, 190, INK)
  paint(x + (right ? 2 : 0), 94, width - 2, 188, colour)
  for (let row = 100; row < 280; row += 12) {
    for (let brick = row % 24 ? 0 : 8; brick < width - 8; brick += 18) {
      paint(x + brick + 3, row, 7, 2, shade(colour, -0.13))
    }
  }
  paint(x - eaves, 84, width + 6, 12, INK)
  paint(x - Math.max(0, eaves - 2), 86, width + 4, 8, '#8a3a4a')
  paint(x - Math.max(0, eaves - 2), 86, width + 4, 2, '#c0607a')
  for (const y of [110, 176]) {
    drawWindow(paint, x + 14, y)
    drawWindow(paint, x + 50, y)
  }
}

function drawLine(
  paint: Paint,
  line: { y: number; sag: number },
  laundry: Laundry[],
  spread: number,
) {
  // Around the middle, so that the lines reach the houses on both sides.
  for (let x = HOUSE; x < 480 * spread - HOUSE; x += 2) {
    paint(x, lineAt(line, x / spread), 2, 2, ROPE)
  }
  for (const [ruledX, colour, width, height] of laundry) {
    const x = Math.round(ruledX * spread)
    const y = lineAt(line, ruledX) + 1
    paint(x, y, width, height, INK)
    paint(x + 1, y, width - 2, height - 1, colour)
    paint(x + 1, y, width - 2, 3, shade(colour, 0.4))
    paint(x + 3, y - 3, 2, 6, WOOD)
    paint(x + width - 5, y - 3, 2, 6, WOOD)
  }
}

function drawGarden(paint: Paint, spread: number) {
  for (let x = 0; x < 480 * spread; x += 20) {
    const higher = (x * 7) % 13
    const top = 246 - higher
    paint(x, top, 21, HEDGE_FOOT - top, INK)
    paint(x + 1, top + 2, 19, HEDGE_FOOT - top, '#1f7a44')
    paint(x + 3, top + 4, 9, 4, '#3faa5a')
  }
  paint(0, 272, 480 * spread, 88, '#4fae52')
  for (let blade = 0; blade < 90 * spread; blade += 1) {
    const colour = blade % 3 ? '#3f9a46' : '#7ad06a'
    paint((blade * 97) % (480 * spread), 276 + ((blade * 41) % 82), 3, 2, colour)
  }
}

function drawWashingMachine(paint: Paint) {
  paint(28, 284, 66, 64, INK)
  paint(30, 286, 62, 60, '#e8ecff')
  paint(30, 286, 62, 10, '#b8c0e0')
  paint(34, 289, 14, 4, ROPE)
  paint(78, 288, 5, 5, '#ff4a5e')
  paint(86, 288, 4, 5, '#3fffb0')
  paint(40, 300, 42, 40, INK)
  paint(43, 303, 36, 34, '#8a94c0')
  paint(47, 307, 28, 26, '#1a2a5a')
  paint(94, 302, 6, 40, INK)
  paint(94, 304, 18, 34, INK)
  paint(96, 306, 14, 30, '#8a94c0')
  paint(99, 310, 8, 22, '#7ac0f0')
  for (const [x, y, size] of [
    [52, 320, 8],
    [62, 312, 6],
    [60, 326, 9],
  ]) {
    paint(x, y, size, size, '#d6f0ff')
  }
}

/** The basket stands in front of the cat, so it is drawn on its own. */
export const BASKET = { width: 56, height: 38 }

/** Around the middle of its upper edge. */
export function drawBasket(paint: Paint) {
  paint(-26, 3, 52, 34, INK)
  paint(-24, 5, 48, 30, '#c8904a')
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 6; column += 1) {
      paint(-24 + column * 8 + (row % 2) * 4, 7 + row * 7, 4, 4, '#94602a')
    }
  }
  paint(-28, 0, 56, 7, INK)
  paint(-26, 1, 52, 4, WOOD)
}

/**
 * Everything in the yard that does not move, with or without the laundry on the lines.
 *
 * @param spread how much wider than in the rules it is painted, with everything in its own shape
 */
export function drawYard(paint: Paint, emptyLines = false, spread = 1) {
  drawSky(paint, spread)
  drawRoofs(paint, spread)
  drawHouse(paint, 0, '#d88a5a', false)
  drawHouse(paint, 480 * spread - HOUSE, '#d8b05a', true)
  LINES.forEach((line, index) => drawLine(paint, line, emptyLines ? [] : LAUNDRY[index], spread))
  drawGarden(paint, spread)
  drawWashingMachine(paint)
}
