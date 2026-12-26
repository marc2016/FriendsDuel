import type { Paint } from '@/looks/hideAndSeekWorld/propArt'

const WIDTH = 480
const HEIGHT = 270
/** Where the snow begins below the fence. */
const HORIZON = 104

const SKY = ['#2b3f7a', '#3a5594', '#5478b4', '#7a9fcf', '#a8c4e0', '#d3dfec']
const FAR_SNOW = '#cfe0f0'
const SNOW = '#a9c8e4'
const FIELD = '#94b8da'
const FIELD_LIGHT = '#a0c2e0'
const LINE = '#6f97c2'
const TREE = '#1f5a4a'
const TREE_DARK = '#17443c'
const TREE_SNOW = '#e8f2fb'
const WOOD = '#7a5236'
const WOOD_DARK = '#553622'

function drawTree(paint: Paint, x: number, foot: number, size: number) {
  paint(x - 2, foot - 6, 4, 6, WOOD_DARK)
  for (let level = 0; level < 3; level += 1) {
    const half = size - level * Math.floor(size / 4)
    const bottom = foot - 5 - level * Math.floor(size * 0.6)
    for (let row = 0; row < size; row += 2) {
      const wide = Math.max(1, Math.round(half * (1 - row / size)))
      paint(x - wide, bottom - row, wide * 2, 2, row % 4 ? TREE : TREE_DARK)
    }
    paint(x - half, bottom, Math.floor(half * 0.8), 2, TREE_SNOW)
    paint(x + 2, bottom - Math.floor(size / 2), Math.floor(half / 3), 2, TREE_SNOW)
  }
}

function drawHut(paint: Paint, x: number) {
  paint(x, 70, 52, 34, WOOD_DARK)
  paint(x + 2, 72, 48, 32, WOOD)
  for (let row = 78; row < 104; row += 6) paint(x + 2, row, 48, 1, WOOD_DARK)
  for (let row = 0; row < 18; row += 2) {
    paint(x - 6 + row * 1.5, 70 - row, 64 - row * 3, 2, row < 4 ? '#b8cfe6' : '#eef5fc')
  }
  paint(x + 8, 80, 12, 12, WOOD_DARK)
  paint(x + 9, 81, 10, 10, '#ffd98a')
  paint(x + 30, 82, 13, 22, WOOD_DARK)
  paint(x + 40, 44, 6, 12, '#8a4a3a')
}

/**
 * The snowy meadow with the field as large as a tennis court.
 *
 * @param field its left, upper, right and lower edge in the picture
 */
export function drawMeadow(
  paint: Paint,
  field: { left: number; top: number; right: number; bottom: number },
) {
  SKY.forEach((colour, band) => paint(0, band * 14, WIDTH, 15, colour))
  for (let star = 0; star < 26; star += 1) {
    paint((star * 97) % WIDTH, (star * 31) % 38, 1 + (star % 5 ? 0 : 1), 1, '#eaf2ff')
  }
  // Far hills.
  for (let x = 0; x < WIDTH; x += 4) {
    const high = 16 + Math.round(8 * Math.sin(x / 46) + 5 * Math.sin(x / 17 + 2))
    paint(x, HORIZON - 14 - high, 4, high + 20, FAR_SNOW)
  }
  for (const [x, size] of [
    [18, 15],
    [52, 11],
    [84, 17],
    [150, 12],
    [186, 16],
    [226, 10],
    [262, 15],
    [300, 12],
    [398, 16],
    [432, 11],
    [462, 17],
  ]) {
    drawTree(paint, x, HORIZON, size)
  }
  drawHut(paint, 326)
  paint(0, HORIZON, WIDTH, HEIGHT - HORIZON, SNOW)
  // The fence behind the field.
  for (let x = 4; x < WIDTH; x += 24) {
    paint(x, HORIZON - 7, 4, 14, WOOD)
    paint(x, HORIZON - 8, 4, 2, '#ffffff')
  }
  paint(0, HORIZON - 3, WIDTH, 2, WOOD)
  paint(0, HORIZON - 4, WIDTH, 1, '#ffffff')
  const { left, top, right, bottom } = field
  paint(left - 2, top - 2, right - left + 4, bottom - top + 4, LINE)
  paint(left, top, right - left, bottom - top, FIELD)
  for (let spot = 0; spot < 90; spot += 1) {
    const x = left + 4 + ((spot * 137) % (right - left - 22))
    const y = top + 3 + ((spot * 53) % (bottom - top - 8))
    paint(x, y, 6 + (spot % 9), 2, FIELD_LIGHT)
  }
  // The line in the middle, trodden into the snow.
  const middle = Math.round((left + right) / 2)
  for (let y = top; y < bottom; y += 10) paint(middle - 1, y, 2, 6, LINE)
}
