import {
  paintMovingSkyline,
  paintStillSkyline,
  paintWater,
  type Skyline,
  type SkylineCanvas,
} from '@/looks/skyline/skyline'
import { artSize } from '@/looks/skyline/useSkylineCanvas'

const PC = [480, 300] as const
const PHONE = [130, 282] as const

/** A canvas that keeps the opaque pixels and a line for everything drawn on it. */
function canvasOf(width: number, height: number) {
  const pixels = new Map<string, string>()
  const strokes: string[] = []
  const paint: SkylineCanvas = {
    fillStyle: '',
    globalAlpha: 1,
    fillRect(x, y, rectWidth, rectHeight) {
      for (const value of [x, y, rectWidth, rectHeight])
        if (!Number.isInteger(value)) throw new Error(`${value} is no whole pixel`)
      strokes.push(
        `${String(paint.fillStyle)} ${paint.globalAlpha} ${x} ${y} ${rectWidth} ${rectHeight}`,
      )
      if (paint.globalAlpha < 1) return
      for (let row = Math.max(0, y); row < Math.min(height, y + rectHeight); row++)
        for (let column = Math.max(0, x); column < Math.min(width, x + rectWidth); column++)
          pixels.set(`${column},${row}`, String(paint.fillStyle))
    },
  }
  return { paint, strokes, colourAt: (x: number, y: number) => pixels.get(`${x},${y}`) }
}

function skylineAt(time: number, [width, height]: readonly [number, number]) {
  const canvas = canvasOf(width, height)
  const skyline = paintStillSkyline(canvas.paint, width, height)
  paintMovingSkyline(canvas.paint, skyline, time)
  return { ...canvas, skyline }
}

function housetop({ colourAt }: ReturnType<typeof canvasOf>, { shore }: Skyline, x: number) {
  let y = shore - 1
  while (['#180c33', '#3a1f66', '#241348'].includes(colourAt(x, y) ?? '')) y--
  return y
}

test('the wide city has a red sign on the left, a blue one on the right and a moon in the sky', () => {
  const { colourAt } = skylineAt(4, PC)

  expect(colourAt(13, 126)).toBe('#ff3f5a')
  expect(colourAt(443, 132)).toBe('#3f9aff')
  expect(colourAt(384, 51)).toBe('#fff4dd')
})

test('the city on an upright phone goes without signs, which the page would cut off', () => {
  const { strokes } = skylineAt(4, PHONE)

  expect(strokes.some((stroke) => stroke.startsWith('#0d0620'))).toBe(false)
})

test('the houses are tall at the edges and low in the middle, behind the page', () => {
  const canvas = canvasOf(...PC)
  const skyline = paintStillSkyline(canvas.paint, ...PC)

  const middle = housetop(canvas, skyline, 240)
  expect(housetop(canvas, skyline, 27)).toBeLessThan(middle - 50)
  expect(housetop(canvas, skyline, 460)).toBeLessThan(middle - 50)
})

test('light text keeps a contrast of 4.5 to 1 on every colour of the sky', () => {
  const luminance = (colour: string) =>
    [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
      const value = parseInt(colour.slice(1 + index * 2, 3 + index * 2), 16) / 255
      return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    }, 0)
  const canvas = canvasOf(...PC)
  // The first thing on the canvas is the sky, row by row in whole pixels.
  paintStillSkyline(canvas.paint, ...PC)
  const sky = canvas.strokes
    .slice(
      0,
      canvas.strokes.findIndex((stroke) => stroke.startsWith('#ffd9f0')),
    )
    .map((stroke) => stroke.split(' ')[0])

  expect(new Set(sky).size).toBeGreaterThan(20)
  for (const colour of new Set(sky))
    expect((luminance('#e4dffa') + 0.05) / (luminance(colour) + 0.05), colour).toBeGreaterThan(4.5)
})

test('the airship, stars and windows move, the houses stay', () => {
  const early = skylineAt(4, PC)
  const later = skylineAt(9, PC)

  expect(later.strokes).not.toEqual(early.strokes)
  expect(later.skyline).toEqual(early.skyline)
  expect(skylineAt(4, PC).strokes).toEqual(early.strokes)
})

test('the water mirrors the rows above the shore, further up the lower it gets', () => {
  const { paint } = canvasOf(...PC)
  const skyline = paintStillSkyline(paint, ...PC)
  const copies: [number, number, number][] = []

  paintWater(paint, skyline, 4, (...copy) => copies.push(copy))

  expect(copies).toHaveLength(300 - skyline.shore)
  expect(copies[0].slice(0, 2)).toEqual([skyline.shore - 1, skyline.shore])
  expect(copies.at(-1)?.[0]).toBeLessThan(skyline.shore - 60)
  for (const [, to, aside] of copies) {
    expect(to).toBeGreaterThanOrEqual(skyline.shore)
    expect(Number.isInteger(aside)).toBe(true)
  }
})

test.each([
  [390, 844, 130, 282],
  [1440, 900, 480, 300],
  [1920, 1080, 480, 270],
  [3840, 2160, 549, 309],
])('a window of %i × %i shows %i × %i art pixels', (width, height, across, down) => {
  expect(artSize(width, height)).toEqual({ width: across, height: down })
})
