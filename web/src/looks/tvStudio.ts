// The stage of Pixel: a TV studio drawn pixel by pixel on a small canvas that the page scales up
// without smoothing. Only this stage knows these colours.

const WALL = ['#0b0620', '#100828', '#150a30', '#1a0c38', '#1f0e40', '#241048']
const BEAMS = ['#3a1a5a', '#4a3420', '#1a345a']
const BULB = '#ffd23f'
const BRIGHT_BULB = '#fff4c0'
const LED_DARK = '#120830'
const STEEL = '#5a5070'
const DARK_STEEL = '#3a3050'
const CASING = '#2a2440'
const LENS = '#14101e'
const RED_LIGHT = '#ff3f5a'
const BLUE_LIGHT = '#3f8aff'
const RED_DIM = '#7a1830'
const BLUE_DIM = '#123f7a'

const LETTERS: Record<string, string[]> = {
  O: ['0110', '1001', '1001', '1001', '0110'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  I: ['111', '010', '010', '010', '111'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  V: ['1001', '1001', '1001', '0110', '0110'],
  S: ['0111', '1000', '0110', '0001', '1110'],
}

type Paint = {
  fillStyle: string | CanvasGradient | CanvasPattern
  fillRect: CanvasRect['fillRect']
}

type Pen = ReturnType<typeof penFor>

function penFor(paint: Paint) {
  const rect = (x: number, y: number, width: number, height: number, colour: string) => {
    paint.fillStyle = colour
    paint.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }
  const plot = (x: number, y: number, colour: string) => rect(x, y, 1, 1, colour)
  const line = (fromX: number, fromY: number, toX: number, toY: number, colour: string) => {
    let x = Math.round(fromX)
    let y = Math.round(fromY)
    const endX = Math.round(toX)
    const endY = Math.round(toY)
    const dx = Math.abs(endX - x)
    const dy = -Math.abs(endY - y)
    const stepX = x < endX ? 1 : -1
    const stepY = y < endY ? 1 : -1
    let error = dx + dy
    for (;;) {
      plot(x, y, colour)
      if (x === endX && y === endY) return
      const doubled = 2 * error
      if (doubled >= dy) {
        error += dy
        x += stepX
      }
      if (doubled <= dx) {
        error += dx
        y += stepY
      }
    }
  }
  // A cone of light from (x, y) that widens to fromX..toX at endY, lit only on every third pixel.
  const beam = (x: number, y: number, fromX: number, toX: number, endY: number, colour: string) => {
    for (let row = Math.round(y); row < endY; row++) {
      const share = (row - y) / (endY - y)
      const left = x + (fromX - x) * share
      const right = x + (toX - x) * share
      for (
        let column = Math.round(Math.min(left, right));
        column <= Math.max(left, right);
        column++
      )
        if ((column + row) % 3 === 0) plot(column, row, colour)
    }
  }
  return { rect, plot, line, beam }
}

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function word(pen: Pen, text: string, x: number, y: number, size: number, colour: string) {
  let left = x
  for (const letter of text) {
    if (letter === ' ') {
      left += 3 * size
      continue
    }
    LETTERS[letter].forEach((row, gridY) =>
      [...row].forEach((bit, gridX) => {
        if (bit === '1') pen.rect(left + gridX * size, y + gridY * size, size, size, colour)
      }),
    )
    left += (LETTERS[letter][0].length + 1) * size
  }
}

function camera(pen: Pen, x: number, base: number, scale: number, facing: 1 | -1, lit: boolean) {
  const legs = 22 * scale
  pen.line(x, base - legs, x - 9 * scale, base, STEEL)
  pen.line(x, base - legs, x + 9 * scale, base, STEEL)
  pen.line(x, base - legs, x, base, STEEL)
  pen.rect(x - 3 * scale, base - legs - 3 * scale, 6 * scale, 3 * scale, DARK_STEEL)
  const bodyWidth = 22 * scale
  const bodyHeight = 12 * scale
  const bodyX = facing > 0 ? x - 8 * scale : x - bodyWidth + 8 * scale
  const bodyY = base - legs - 3 * scale - bodyHeight
  pen.rect(bodyX, bodyY, bodyWidth, bodyHeight, CASING)
  pen.rect(bodyX, bodyY, bodyWidth, 2, '#4a4070')
  const lensX = facing > 0 ? bodyX + bodyWidth : bodyX - 9 * scale
  pen.rect(lensX, bodyY + 2 * scale, 9 * scale, bodyHeight - 4 * scale, LENS)
  pen.rect(
    facing > 0 ? lensX + 9 * scale - 2 : lensX,
    bodyY + 3 * scale,
    2,
    bodyHeight - 6 * scale,
    '#5aa0ff',
  )
  pen.rect(
    bodyX + (facing > 0 ? 2 : bodyWidth - 6 * scale),
    bodyY - 4 * scale,
    4 * scale,
    4 * scale,
    CASING,
  )
  pen.rect(
    bodyX + (facing > 0 ? 3 : bodyWidth - 5 * scale),
    bodyY - 3 * scale,
    2 * scale,
    2 * scale,
    lit ? RED_LIGHT : '#5a1a20',
  )
  pen.rect(
    facing > 0 ? bodyX - 8 * scale : bodyX + bodyWidth,
    bodyY + bodyHeight - 3 * scale,
    8 * scale,
    2,
    STEEL,
  )
}

function crane(pen: Pen, width: number, horizon: number, scale: number) {
  const pillarX = width * 0.86
  pen.rect(pillarX - 2, horizon - 40 * scale, 4, 40 * scale, DARK_STEEL)
  pen.rect(pillarX - 7 * scale, horizon - 4, 14 * scale, 4, DARK_STEEL)
  const armEndX = width * 0.62
  const armEndY = horizon - 96 * scale
  pen.line(pillarX + 18 * scale, horizon - 30 * scale, armEndX, armEndY, STEEL)
  pen.line(pillarX + 18 * scale, horizon - 29 * scale, armEndX, armEndY + 1, DARK_STEEL)
  pen.rect(pillarX + 14 * scale, horizon - 34 * scale, 8 * scale, 8 * scale, CASING)
  pen.rect(armEndX - 10 * scale, armEndY, 14 * scale, 9 * scale, CASING)
  pen.rect(armEndX - 16 * scale, armEndY + 2 * scale, 6 * scale, 5 * scale, LENS)
  pen.rect(armEndX + 1, armEndY - 3, 3, 3, RED_LIGHT)
}

function teamFloor(pen: Pen, width: number, height: number, horizon: number) {
  pen.rect(0, horizon, width, height - horizon, '#0a0618')
  pen.rect(0, horizon, width, 1, '#ff2f8e')
  for (let row = 1; ; row++) {
    const y = horizon + Math.round(row * row * 0.35 + row * 1.2)
    if (y >= height) break
    pen.rect(0, y, width * 0.38, 1, RED_DIM)
    pen.rect(width * 0.38, y, width * 0.24, 1, '#6b4a12')
    pen.rect(width * 0.62, y, width, 1, BLUE_DIM)
  }
  for (let ray = -14; ray <= 14; ray++) {
    const colour = ray < -3 ? '#a82040' : ray > 3 ? '#1f63b8' : '#b8862a'
    pen.line(width / 2 + ray * 4, horizon, width / 2 + ray * width * 0.09, height + 4, colour)
  }
}

function onAirSign(pen: Pen, x: number, y: number) {
  pen.rect(x, y, 33, 11, '#1a0c20')
  pen.rect(x + 1, y + 1, 31, 9, RED_LIGHT)
  word(pen, 'ON AIR', x + 3, y + 3, 1, '#fff4f4')
}

type Studio = {
  width: number
  horizon: number
  scale: number
  centreX: number
  lamps: number[]
}

type LedWall = { x: number; y: number; width: number; height: number }

function wall(pen: Pen, { width, horizon, scale }: Studio) {
  const random = randomFrom(5)
  const band = Math.ceil(horizon / WALL.length)
  WALL.forEach((colour, index) => pen.rect(0, index * band, width, band, colour))
  for (let x = 0; x < width; x += 16 * scale) pen.rect(x, 14, 1, horizon - 14, '#2a1650')
  for (let dot = 0; dot < (width * horizon) / 260; dot++)
    pen.plot(
      random() * width,
      16 + random() * (horizon - 30),
      random() < 0.5 ? '#3a2470' : '#5a3a90',
    )
}

function spotlightBeams(pen: Pen, { width, horizon, scale, centreX, lamps }: Studio) {
  lamps.forEach((share, index) => {
    const x = width * share
    const target = x + (x < centreX ? 30 : x > centreX ? -30 : 0) * scale
    pen.beam(x, 14, target - 14 * scale, target + 14 * scale, horizon, BEAMS[index % BEAMS.length])
  })
}

function ledWallOf({ horizon, scale, centreX }: Studio): LedWall {
  const width = Math.round(132 * scale)
  const height = Math.round(62 * scale)
  return {
    x: Math.round(centreX - width / 2),
    y: horizon - height - 18 * scale,
    width,
    height,
  }
}

function ledWall(pen: Pen, { x, y, width, height }: LedWall) {
  pen.rect(x - 4, y - 4, width + 8, height + 8, '#2a1650')
  for (let step = 0; step <= width + 8; step += 3) {
    const bulb = step % 6 ? BULB : BRIGHT_BULB
    pen.plot(x - 4 + step, y - 4, bulb)
    pen.plot(x - 4 + step, y + height + 3, bulb)
  }
  for (let step = 0; step <= height + 8; step += 3) {
    pen.plot(x - 4, y - 4 + step, BULB)
    pen.plot(x + width + 3, y - 4 + step, BULB)
  }
  pen.rect(x, y, width, height, LED_DARK)
  for (let row = y; row < y + height; row += 2) pen.rect(x, row, width, 1, '#1a0c40')
}

function showLogo(pen: Pen, { scale, centreX }: Studio, led: LedWall) {
  const medalRadius = Math.round(22 * scale)
  const medalY = led.y + led.height / 2
  for (let y = -medalRadius; y <= medalRadius; y++) {
    const half = medalRadius - Math.max(0, Math.abs(y) - medalRadius * 0.55)
    pen.rect(centreX - half, medalY + y, half, 1, '#c8203a')
    pen.rect(centreX, medalY + y, half, 1, '#1f63b8')
  }
  const centreRadius = Math.round(medalRadius * 0.62)
  for (let y = -centreRadius; y <= centreRadius; y++) {
    const half = centreRadius - Math.max(0, Math.abs(y) - centreRadius * 0.55)
    pen.rect(centreX - half, medalY + y, half * 2, 1, BULB)
  }
  const letterSize = Math.max(1, Math.round(2 * scale))
  word(
    pen,
    'VS',
    Math.round(centreX - 4.5 * letterSize),
    Math.round(medalY - 2.5 * letterSize),
    letterSize,
    LED_DARK,
  )
  const lightsY = led.y + led.height - 8 * scale
  for (let light = 0; light < 6; light++) {
    const offset = 6 * scale + light * 7 * scale
    pen.rect(led.x + offset, lightsY, 4 * scale, 3 * scale, RED_LIGHT)
    pen.rect(led.x + led.width - 4 * scale - offset, lightsY, 4 * scale, 3 * scale, BLUE_LIGHT)
  }
}

function teamColumns(pen: Pen, { horizon, scale }: Studio, led: LedWall) {
  for (const [x, lit, dim] of [
    [led.x - 18 * scale, RED_LIGHT, RED_DIM],
    [led.x + led.width + 12 * scale, BLUE_LIGHT, BLUE_DIM],
  ] as const) {
    for (let segment = 0, y = led.y - 6; y < horizon; segment++, y += 4)
      pen.rect(x, y, 6 * scale, 3, segment % 3 === 0 ? lit : dim)
  }
}

function stageEdge(pen: Pen, { horizon, scale, centreX }: Studio, led: LedWall) {
  const left = centreX - led.width * 0.8
  pen.rect(left, horizon - 6 * scale, led.width * 1.6, 6 * scale, '#1d1040')
  pen.rect(left, horizon - 6 * scale, led.width * 1.6, 1, '#ff8ad0')
}

function truss(pen: Pen, { width, lamps }: Studio) {
  pen.rect(0, 0, width, 14, '#0b0620')
  pen.rect(0, 4, width, 2, STEEL)
  pen.rect(0, 10, width, 2, STEEL)
  for (let x = 0; x < width; x += 6) pen.line(x, 6, x + 4, 10, DARK_STEEL)
  lamps.forEach((share) => {
    const x = width * share
    pen.rect(x - 4, 12, 8, 6, CASING)
    pen.rect(x - 3, 17, 6, 2, BRIGHT_BULB)
  })
}

// The tall studio leaves out two spotlights, the second camera and the crane: on 130 pixels they
// would lie on top of each other.
export function paintTvStudio(paint: Paint, width: number, height: number, horizonShare: number) {
  const pen = penFor(paint)
  const tall = width < 200
  const studio: Studio = {
    width,
    horizon: Math.round(height * horizonShare),
    scale: Math.min(1, width / 180),
    centreX: width / 2,
    lamps: tall ? [0.2, 0.5, 0.8] : [0.1, 0.3, 0.5, 0.7, 0.9],
  }
  const led = ledWallOf(studio)
  const { horizon, scale } = studio

  wall(pen, studio)
  spotlightBeams(pen, studio)
  ledWall(pen, led)
  showLogo(pen, studio, led)
  teamColumns(pen, studio, led)
  stageEdge(pen, studio, led)
  truss(pen, studio)
  onAirSign(pen, tall ? 6 : 12, 22)
  camera(pen, width * (tall ? 0.1 : 0.14), horizon, scale, 1, true)
  if (!tall) {
    camera(pen, width * 0.95, horizon, scale, -1, false)
    crane(pen, width, horizon, scale)
  }
  teamFloor(pen, width, height, horizon)
}

// One picture for wide screens and one for tall ones, as data URLs; none where the browser cannot
// draw, as in tests.
export function pixelStagePictures(): { wide: string; tall: string } | null {
  const draw = (width: number, height: number, horizonShare: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const paint = /jsdom/.test(navigator.userAgent) ? null : canvas.getContext('2d')
    if (!paint) return null
    paintTvStudio(paint, width, height, horizonShare)
    return canvas.toDataURL()
  }
  const wide = draw(320, 180, 0.66)
  const tall = draw(130, 282, 0.86)
  return wide && tall ? { wide, tall } : null
}
