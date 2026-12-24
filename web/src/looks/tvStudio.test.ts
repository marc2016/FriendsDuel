import { paintTvStudio } from '@/looks/tvStudio'

function paintStudio(width: number, height: number, horizonShare: number) {
  const pixels = new Map<string, string>()
  const paint = {
    fillStyle: '' as string | CanvasGradient | CanvasPattern,
    fillRect(x: number, y: number, rectWidth: number, rectHeight: number) {
      for (let row = Math.max(0, y); row < Math.min(height, y + rectHeight); row++)
        for (let column = Math.max(0, x); column < Math.min(width, x + rectWidth); column++)
          pixels.set(`${column},${row}`, String(paint.fillStyle))
    },
  }
  paintTvStudio(paint, width, height, horizonShare)
  return {
    colourAt: (x: number, y: number) => pixels.get(`${x},${y}`),
    colours: new Set(pixels.values()),
  }
}

const WIDE = [320, 180, 0.66] as const

test('the wide studio shows spotlights with beams, the LED wall with the show logo, a camera with a red light and the On Air sign, but no sky, sun or city', () => {
  const { colourAt, colours } = paintStudio(...WIDE)

  expect(colourAt(29, 17)).toBe('#fff4c0')
  expect(colourAt(42, 60)).toBe('#3a1a5a')
  expect(colourAt(96, 35)).toBe('#fff4c0')
  expect(colourAt(140, 70)).toBe('#c8203a')
  expect(colourAt(148, 70)).toBe('#ffd23f')
  expect(colourAt(178, 70)).toBe('#1f63b8')
  expect(colourAt(151, 65)).toBe('#120830')
  expect(colourAt(40, 79)).toBe('#ff3f5a')
  expect(colourAt(14, 24)).toBe('#ff3f5a')
  expect(colourAt(16, 25)).toBe('#fff4f4')
  for (const skySunOrCity of ['#4a1a66', '#ffe15a', '#ff9a3f', '#ff3f86', '#160c30'])
    expect(colours).not.toContain(skySunOrCity)
})

test('the floor of the wide studio is red on the left, gold in the middle and blue on the right', () => {
  const { colourAt } = paintStudio(...WIDE)

  expect(colourAt(20, 121)).toBe('#7a1830')
  expect(colourAt(162, 121)).toBe('#6b4a12')
  expect(colourAt(300, 121)).toBe('#123f7a')
})

test('the tall studio shows the LED wall with the show logo, a camera with a red light and the team floor', () => {
  const { colourAt } = paintStudio(130, 282, 0.86)

  expect(colourAt(50, 208)).toBe('#c8203a')
  expect(colourAt(56, 208)).toBe('#ffd23f')
  expect(colourAt(78, 208)).toBe('#1f63b8')
  expect(colourAt(10, 214)).toBe('#ff3f5a')
  expect(colourAt(8, 24)).toBe('#ff3f5a')
  expect(colourAt(10, 245)).toBe('#7a1830')
  expect(colourAt(63, 245)).toBe('#6b4a12')
  expect(colourAt(102, 245)).toBe('#123f7a')
})

test('the wide studio adds a second camera and a camera crane with a red light', () => {
  const { colourAt } = paintStudio(...WIDE)

  expect(colourAt(307, 79)).toBe('#5a1a20')
  expect(colourAt(199, 20)).toBe('#ff3f5a')
})

test('light columns and lights on the LED wall shine in the team colours beside a lit stage edge', () => {
  const { colourAt } = paintStudio(...WIDE)

  expect(colourAt(76, 33)).toBe('#ff3f5a')
  expect(colourAt(76, 37)).toBe('#7a1830')
  expect(colourAt(238, 33)).toBe('#3f8aff')
  expect(colourAt(238, 37)).toBe('#123f7a')
  expect(colourAt(100, 93)).toBe('#ff3f5a')
  expect(colourAt(216, 93)).toBe('#3f8aff')
  expect(colourAt(160, 113)).toBe('#ff8ad0')
  expect(colourAt(160, 116)).toBe('#1d1040')
})

test.each([WIDE, [130, 282, 0.86] as const])(
  'the studio %ix%i is painted in whole pixels and the same for every game and every screen',
  (width, height, horizonShare) => {
    const paintOnce = () => {
      const pixels: string[] = []
      const paint = {
        fillStyle: '' as string | CanvasGradient | CanvasPattern,
        fillRect(x: number, y: number, rectWidth: number, rectHeight: number) {
          for (const value of [x, y, rectWidth, rectHeight])
            expect(Number.isInteger(value)).toBe(true)
          pixels.push(`${String(paint.fillStyle)} ${x} ${y} ${rectWidth} ${rectHeight}`)
        },
      }
      paintTvStudio(paint, width, height, horizonShare)
      return pixels
    }

    const first = paintOnce()
    expect(first.length).toBeGreaterThan(1000)
    expect(paintOnce()).toEqual(first)
  },
)
