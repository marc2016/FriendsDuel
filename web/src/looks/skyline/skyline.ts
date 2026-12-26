// The stage of Pixel: the city at night in which the show takes place, drawn pixel by pixel on a
// small canvas that the page scales up without smoothing. The tall houses stand at the edges, so
// that the middle stays calm behind the page. Only this stage knows these colours.

// The sky stays dark enough down to the horizon for light text without a card (4.5 to 1).
const SKY = ['#0b0a2a', '#17103f', '#341660', '#5f1c70', '#8a2468', '#96354f', '#8f4a34']
const SKY_STEPS = 26
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const NEON_RED = '#ff3f5a'
const NEON_BLUE = '#3f9aff'
const GOLD = '#ffd23f'
const NIGHT = '#160a3a'

const LETTERS: Record<string, string[]> = {
  D: ['1110', '1001', '1001', '1001', '1110'],
  E: ['111', '100', '110', '100', '111'],
  I: ['1', '1', '1', '1', '1'],
  L: ['100', '100', '100', '100', '111'],
  P: ['1110', '1001', '1110', '1000', '1000'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  U: ['1001', '1001', '1001', '1001', '0110'],
}
const LETTER_HEIGHT = 5
const LETTER_STEP = 7

export type SkylineCanvas = {
  fillStyle: string | CanvasGradient | CanvasPattern
  globalAlpha: number
  fillRect(x: number, y: number, width: number, height: number): void
}

type Star = { x: number; y: number; phase: number; large: boolean }
type RestlessWindow = {
  x: number
  y: number
  width: number
  height: number
  dark: string
  phase: number
}

/** What moves in front of the still picture, and where. */
export type Skyline = {
  width: number
  height: number
  tall: boolean
  shore: number
  stars: Star[]
  windows: RestlessWindow[]
  beacons: { x: number; y: number }[]
}

type Lights = {
  acrossStep: number
  downStep: number
  width: number
  height: number
  share: number
  colours: string[]
  dark: string
}

type Row = {
  lowest: number
  highest: number
  narrowest: number
  widest: number
  wall: string
  edge: string
  /** Tall houses at the edges and low ones in the middle. */
  valley: boolean
  lights?: Lights
}

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** Always the same number between 0 and 1 for the same two numbers. */
function chance(a: number, b = 0) {
  const wave = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return wave - Math.floor(wave)
}

function penFor(paint: SkylineCanvas) {
  const rect = (x: number, y: number, width: number, height: number, colour: string) => {
    paint.fillStyle = colour
    paint.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }
  const faint = (strength: number, draw: () => void) => {
    paint.globalAlpha = strength
    draw()
    paint.globalAlpha = 1
  }
  const disc = (x: number, y: number, radiusX: number, radiusY: number, colour: string) => {
    for (let row = -radiusY; row <= radiusY; row++) {
      const half = Math.round(radiusX * Math.sqrt(1 - (row / (radiusY + 0.5)) ** 2))
      rect(Math.round(x) - half, Math.round(y) + row, half * 2, 1, colour)
    }
  }
  const letter = (sign: string, x: number, y: number, size: number, colour: string) =>
    LETTERS[sign].forEach((row, down) =>
      [...row].forEach((bit, across) => {
        if (bit === '1') rect(x + across * size, y + down * size, size, size, colour)
      }),
    )
  return { rect, faint, disc, letter }
}

type Pen = ReturnType<typeof penFor>

function mixed(share: number) {
  const place = Math.min(1, Math.max(0, share)) * (SKY.length - 1)
  const index = Math.min(SKY.length - 2, Math.floor(place))
  const channels = [1, 3, 5].map((at) => {
    const from = parseInt(SKY[index].slice(at, at + 2), 16)
    const to = parseInt(SKY[index + 1].slice(at, at + 2), 16)
    return Math.round(from + (to - from) * (place - index))
  })
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

// Steps of colour whose borders dissolve into a pattern of dots, as on old game consoles.
function sky(pen: Pen, width: number, shore: number) {
  for (let y = 0; y < shore; y++) {
    const level = (y / shore) * SKY_STEPS
    const step = Math.floor(level)
    pen.rect(0, y, width, 1, mixed(step / SKY_STEPS))
    const next = mixed((step + 1) / SKY_STEPS)
    for (let x = 0; x < width; x++)
      if ((level - step) * 16 > DITHER[(y & 3) * 4 + (x & 3)]) pen.rect(x, y, 1, 1, next)
  }
}

function moon(pen: Pen, x: number, y: number, radius: number) {
  pen.faint(0.1, () => {
    pen.disc(x, y, radius + 9, radius + 9, '#ffd9f0')
    pen.disc(x, y, radius + 4, radius + 4, '#ffd9f0')
  })
  pen.disc(x, y, radius, radius, '#ffe9c9')
  pen.disc(x + 2, y + 2, radius - 3, radius - 3, '#fff4dd')
  const crater = (across: number, down: number, size: number) =>
    pen.disc(
      x + radius * across,
      y + radius * down,
      Math.floor(radius * size),
      Math.floor(radius * size),
      '#eccfae',
    )
  crater(-0.35, -0.2, 0.2)
  crater(0.3, 0.35, 0.24)
  crater(0.35, -0.45, 0.08)
}

function clouds(pen: Pen, random: () => number, width: number, height: number) {
  for (let cloud = 0; cloud < 9; cloud++) {
    const y = height * (0.38 + random() * 0.28)
    const x = random() * width
    const length = 30 + random() * 70
    pen.faint(0.3, () => {
      pen.rect(x, y, length, 2, '#c8607a')
      pen.rect(x + 8, y - 2, length * 0.5, 2, '#d07a6a')
      pen.rect(x - 10, y + 2, length * 0.8, 1, '#a8307c')
    })
  }
}

function houses(pen: Pen, random: () => number, skyline: Skyline, row: Row) {
  const { width, shore } = skyline
  let x = -4
  while (x < width) {
    const houseWidth = Math.floor(row.narrowest + random() * (row.widest - row.narrowest))
    const centre = (x + houseWidth / 2) / width
    const outside = Math.min(1, Math.abs(centre - 0.5) * 2)
    const rise = row.valley ? 0.12 + 0.88 * outside ** 1.7 : 1
    const houseHeight = Math.floor(
      (row.lowest + (row.highest - row.lowest) * rise) * (0.7 + random() * 0.3),
    )
    const top = shore - houseHeight
    pen.rect(x, top, houseWidth, houseHeight, row.wall)
    pen.rect(x, top, houseWidth, 1, row.edge)
    pen.rect(centre < 0.5 ? x + houseWidth - 1 : x, top, 1, houseHeight, row.edge)
    roof(pen, random(), skyline, row, x, top, houseWidth)
    if (row.lights) lightWindows(pen, random, skyline, row.wall, row.lights, x, top, houseWidth)
    x += houseWidth + (random() < 0.25 ? 2 : 0)
  }
}

function roof(
  pen: Pen,
  kind: number,
  skyline: Skyline,
  row: Row,
  x: number,
  top: number,
  width: number,
) {
  if (kind < 0.3) {
    const mast = Math.round(x + width / 2)
    pen.rect(mast, top - 9, 1, 9, row.wall)
    if (row.lights) skyline.beacons.push({ x: mast, y: top - 10 })
  } else if (kind < 0.6) pen.rect(x + 3, top - 4, width - 6, 4, row.wall)
  else if (kind < 0.75) pen.rect(x + 4, top - 3, 6, 3, row.wall)
}

function lightWindows(
  pen: Pen,
  random: () => number,
  skyline: Skyline,
  wall: string,
  lights: Lights,
  houseX: number,
  top: number,
  houseWidth: number,
) {
  const { width, height } = lights
  for (let y = top + 4; y < skyline.shore - 3; y += lights.downStep)
    for (let x = houseX + 3; x < houseX + houseWidth - 3; x += lights.acrossStep) {
      const lit = random()
      if (lit < lights.share) {
        const colour = lights.colours[Math.floor(random() * lights.colours.length)]
        pen.rect(x, y, width, height, colour)
        if (random() < 0.12)
          skyline.windows.push({ x, y, width, height, dark: wall, phase: random() * 60 })
      } else if (lit < lights.share + 0.3) pen.rect(x, y, width, height, lights.dark)
    }
}

/** Draws everything that stands still and tells where the rest moves. */
export function paintStillSkyline(paint: SkylineCanvas, width: number, height: number): Skyline {
  const pen = penFor(paint)
  const random = randomFrom(11)
  const tall = width < height
  const shore = Math.round(height * 0.84)
  const skyline: Skyline = {
    width,
    height,
    tall,
    shore,
    stars: Array.from({ length: Math.floor((width * height) / 900) }, () => ({
      x: Math.floor(random() * width),
      y: Math.floor(random() * height * 0.42),
      phase: random() * 60,
      large: random() < 0.15,
    })),
    windows: [],
    beacons: [],
  }
  sky(pen, width, shore)
  // Upright, the moon hangs below the heading of the page.
  if (tall) moon(pen, width * 0.87, height * 0.2, 9)
  else moon(pen, width * 0.8, height * 0.17, 17)
  clouds(pen, random, width, height)
  // Houses grow with the picture, so that a tablet held upright does not look over a village.
  const size = height / 300
  houses(pen, random, skyline, {
    lowest: 26 * size,
    highest: 92 * size,
    narrowest: 9,
    widest: 20,
    wall: '#5a2066',
    edge: '#7a2e74',
    valley: false,
  })
  houses(pen, random, skyline, {
    lowest: 18 * size,
    highest: 150 * size,
    narrowest: 14,
    widest: 26,
    wall: '#3a1656',
    edge: '#5a2474',
    valley: true,
    lights: {
      acrossStep: 4,
      downStep: 5,
      width: 1,
      height: 2,
      share: 0.34,
      colours: ['#ffb35a', '#ff7d8a', '#ffd98a'],
      dark: '#2e1048',
    },
  })
  houses(pen, random, skyline, {
    lowest: 6 * size,
    highest: (tall ? 150 : 215) * size,
    narrowest: 26,
    widest: 44,
    wall: '#180c33',
    edge: '#3a1f66',
    valley: true,
    lights: {
      acrossStep: 6,
      downStep: 8,
      width: 3,
      height: 4,
      share: 0.36,
      colours: [GOLD, '#ffb84a', '#fff0b0', '#7fd4ff', '#ff8ad0'],
      dark: '#241348',
    },
  })
  return skyline
}

function stars(pen: Pen, skyline: Skyline, time: number) {
  for (const { x, y, phase, large } of skyline.stars) {
    const glow = Math.sin(time * 1.3 + phase)
    pen.rect(x, y, 1, 1, glow > 0.2 ? '#fff4ff' : '#8f7fc8')
    if (large && glow > 0.5)
      pen.faint(0.6, () => {
        pen.rect(x - 1, y, 3, 1, '#d8c8ff')
        pen.rect(x, y - 1, 1, 3, '#d8c8ff')
      })
  }
}

function shootingStar(pen: Pen, width: number, time: number) {
  const flown = time % 9
  if (flown >= 0.8) return
  for (let tail = 0; tail < 14; tail++)
    pen.faint(1 - tail / 14, () =>
      pen.rect(width * 0.2 + flown * 170 - tail * 2, 10 + flown * 60 - tail * 0.7, 2, 1, '#ffffff'),
    )
}

// A cone of light from the houses up into the sky that fades out in steps.
function searchlight(
  pen: Pen,
  x: number,
  foot: number,
  target: number,
  colour: string,
  end: number,
) {
  for (let y = 0; y < foot; y++) {
    const share = (foot - y) / foot
    const width = 3 + (end - 3) * share
    const centre = x + (target - x) * share
    pen.faint(0.11 * (1 - Math.floor(share * 8) / 9), () => {
      pen.rect(centre - width / 2, y, width, 1, colour)
      pen.rect(centre - width / 4, y, width / 2, 1, colour)
    })
  }
}

function airship(pen: Pen, { width, height, tall }: Skyline, time: number) {
  const x = Math.round(((time * 7 + width * 0.12) % (width + 90)) - 60)
  const y = Math.round(height * (tall ? 0.27 : 0.14) + Math.sin(time * 0.6) * 2)
  pen.disc(x, y, 23, 8, '#2a1a58')
  pen.disc(x, y - 2, 21, 5, '#4a2f8a')
  pen.rect(x - 29, y - 7, 7, 5, '#c8203a')
  pen.rect(x - 29, y + 3, 7, 5, '#1f63b8')
  pen.rect(x - 6, y + 8, 12, 3, '#180c33')
  let left = x - 10
  for (const sign of 'DUEL') {
    pen.letter(sign, left, y - 3, 1, GOLD)
    left += LETTERS[sign][0].length + 1
  }
}

function neonSign(
  pen: Pen,
  text: string,
  x: number,
  y: number,
  time: number,
  [colour, off]: [string, string],
) {
  const size = 2
  const width = 11 * size
  const height = (text.length * LETTER_STEP + 3) * size
  const on = chance(Math.floor(time * 9), text.length) > 0.02
  const light = on ? colour : off
  pen.rect(x, y, width, height, '#0d0620')
  pen.faint(on ? 0.22 : 0.05, () => pen.rect(x - 3, y - 3, width + 6, height + 6, colour))
  pen.rect(x, y, width, 1, light)
  pen.rect(x, y + height - 1, width, 1, light)
  pen.rect(x, y, 1, height, light)
  pen.rect(x + width - 1, y, 1, height, light)
  ;[...text].forEach((sign, index) => {
    const indent = Math.round((LETTER_HEIGHT - LETTERS[sign][0].length) / 2)
    pen.letter(
      sign,
      x + (3 + indent) * size,
      y + (2 + index * LETTER_STEP) * size,
      size,
      on ? '#fff0f4' : off,
    )
  })
}

/** Draws what moves over the still picture. `time` is in seconds. */
export function paintMovingSkyline(paint: SkylineCanvas, skyline: Skyline, time: number) {
  const pen = penFor(paint)
  const { width, height, tall } = skyline
  stars(pen, skyline, time)
  shootingStar(pen, width, time)
  const swing = width * 0.22
  const end = tall ? 22 : 40
  const foot = Math.round(height * 0.52)
  const left = width * 0.1
  const right = width * 0.9
  searchlight(pen, left, foot, left + 40 + Math.sin(time * 0.35 + 1.1) * swing, '#ff5a7a', end)
  searchlight(pen, right, foot, right - 40 + Math.sin(time * 0.35 + 2.6) * swing, '#5ab4ff', end)
  for (const { x, y, width, height, dark, phase } of skyline.windows)
    if ((time + phase) % 14 < 5) pen.rect(x, y, width, height, dark)
  for (const { x, y } of skyline.beacons) if ((time + x) % 2 < 1) pen.rect(x, y, 1, 1, NEON_RED)
  airship(pen, skyline, time)
  // On a phone the page covers the houses at the edges, so signs there would only be cut off.
  if (tall) return
  neonSign(pen, 'SPIEL', 13, height * 0.42, time, [NEON_RED, '#5a1a30'])
  neonSign(pen, 'DUEL', width - 37, height * 0.44, time, [NEON_BLUE, '#1a3060'])
}

/** Mirrors the city in the water; `copyRow` copies a row of the picture, moved sideways. */
export function paintWater(
  paint: SkylineCanvas,
  { width, height, shore }: Skyline,
  time: number,
  copyRow: (from: number, to: number, aside: number) => void,
) {
  const pen = penFor(paint)
  const depth = height - shore
  for (let row = 0; row < depth; row++)
    copyRow(
      Math.max(0, shore - 1 - Math.floor(row * 1.7)),
      shore + row,
      Math.round(Math.sin(row * 0.9 + time * 2.2) * (1 + row / 14)),
    )
  pen.faint(0.55, () => pen.rect(0, shore, width, depth, NIGHT))
  pen.rect(0, shore, width, 1, '#b8506a')
  for (let wave = 0; wave < width / 9; wave++) {
    const x = chance(wave, 3) * width + Math.sin(time + wave) * 3
    const y = shore + 3 + chance(wave) * (depth - 4)
    pen.faint(0.35 + 0.3 * Math.sin(time * 2 + wave), () =>
      pen.rect(x, y, 3 + chance(wave, 9) * 8, 1, wave % 2 ? '#d07a6a' : '#c8607a'),
    )
  }
}
