// The TV studio of the look Pixel as a room: a world wider than the screen with the talk show set
// on the left, the game area on the right and the audience in front, drawn in layers from back to
// front so that people walk in front of and behind the furniture. A camera shows a part of it.
// Only this drawing knows these colours.
import type { DrawnLayer } from '@/avatar/pixel/pixelFigure'

/** The world in studio pixels. */
export const WORLD = { width: 620, height: 180 }
/** What the camera shows, in studio pixels, and how many canvas pixels one studio pixel takes. */
export const VIEW = { width: 240, height: 135, scale: 2 }
/** Where the camera stands for each set: the top left corner of what it shows. */
export const SHOTS = { talk: { x: 30, y: 42 }, game: { x: 340, y: 12 } } as const
export type Shot = keyof typeof SHOTS
export const CAMERA_MOVE_SECONDS = 2.5

const HORIZON = 112
export const SOFA = { red: { left: 40, width: 96 }, blue: { left: 164, width: 96 } } as const
const SEAT_LINE = 106
const MOST_SEAT_DISTANCE = 26
const FIGURE_WIDTH = 16
const LEG_LAYERS = ['avatar-foot', 'host-legs', 'host-shoes']

const WALL = ['#0b0620', '#100828', '#150a30', '#1a0c38', '#1f0e40', '#241048']
const SKY = ['#080622', '#0e0a30', '#18103e', '#2a1450', '#4a1c62', '#7a2a6e']
const C = {
  steel: '#5a5070',
  darkSteel: '#3a3050',
  casing: '#2a2440',
  bulb: '#ffd23f',
  bright: '#fff4c0',
  gold: '#ffd23f',
  red: '#ff3f5a',
  redDark: '#7a1830',
  redSofa: '#8a2440',
  redSofaDark: '#5a1428',
  blue: '#3f8aff',
  blueSofa: '#24448a',
  blueSofaDark: '#142a5a',
  wood: '#6b4a2a',
  woodDark: '#4a3018',
  floorA: '#1a1030',
  floorB: '#221640',
  ink: '#05030c',
  white: '#f4f0ff',
  moon: '#f4f0c0',
  moonShade: '#d8d4a8',
  star: '#8a84c0',
  slat: '#24183f',
  setWall: '#1c1238',
  riserTop: '#2a1a50',
  riserFront: '#1a1036',
  beam: 'rgba(255, 236, 170, 0.07)',
  rimLight: 'rgba(255, 236, 170, 0.35)',
  skin: ['#f2c29a', '#d79a6a', '#a8714a', '#ffd9b8'],
  crewShirt: '#2a2a3a',
  crewPants: '#1a1a24',
}
const AUDIENCE_SHIRTS = ['#3a2a60', '#2a3a5a', '#4a2a4a', '#2a4a4a', '#3a3a3a']
const AUDIENCE_HAIR = ['#1a1010', '#5a3a1a', '#c8a050', '#2a1a2a', '#888090']
const TOWERS = [
  { colour: '#3a2a6e', lit: '#8a7ac8', count: 14, low: 16, high: 38, wide: 9 },
  { colour: '#1c1446', lit: '#e8b860', count: 11, low: 20, high: 48, wide: 11 },
  { colour: '#0a0820', lit: '#ffd23f', count: 9, low: 8, high: 26, wide: 14 },
]
const LETTERS: Record<string, string> = {
  O: '010101101101010',
  N: '110101101101101',
  A: '010101111101101',
  I: '111010010010111',
  R: '110101110101101',
  F: '111100110100100',
  E: '111100110100111',
  D: '110101101101110',
  S: '011100010001110',
  U: '101101101101111',
  L: '100100100100111',
  ' ': '000000000000000',
}

export type Point = { x: number; y: number }

export type Canvas = {
  fillStyle: string | CanvasGradient | CanvasPattern
  fillRect(x: number, y: number, width: number, height: number): void
  beginPath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  fill(): void
}

export type StudioScene = {
  camera: Point
  /** Seconds since the studio opened; everything that moves follows it. */
  time: number
  /** The figures sitting on the sofa of each team, left to right. */
  seated: { red: DrawnLayer[][]; blue: DrawnLayer[][] }
  /** Figures on their feet in front of the furniture, from back to front. */
  standing?: { figure: DrawnLayer[]; at: Point; walking: boolean }[]
  applause: boolean
  /** The audience holds its breath at a mistake. */
  ooh?: boolean
  /** Turns a fill of a figure, such as a CSS variable, into a colour the canvas understands. */
  colourOf: (fill: string) => string
}

function eased(progress: number) {
  const p = Math.min(1, Math.max(0, progress))
  return p * p * (3 - 2 * p)
}

/** Where the camera stands at `now` on its move from one point to another, started at `startedAt`. */
export function cameraAt(from: Point, to: Point, startedAt: number, now: number): Point {
  const p = eased((now - startedAt) / CAMERA_MOVE_SECONDS)
  return {
    x: Math.round(from.x + (to.x - from.x) * p),
    y: Math.round(from.y + (to.y - from.y) * p),
  }
}

/** The middle of each of `count` places, spread evenly over a sofa that starts at `left`. */
export function seatsOf(count: number, left: number, width: number): number[] {
  if (count === 0) return []
  const distance = Math.min(MOST_SEAT_DISTANCE, (width - FIGURE_WIDTH) / Math.max(1, count - 1))
  const used = distance * (count - 1)
  const first = left + width / 2 - used / 2
  return Array.from({ length: count }, (_, place) => Math.round(first + place * distance))
}

type Pen = ReturnType<typeof penFor>

function penFor(canvas: Canvas, camera: Point) {
  const k = VIEW.scale
  const rect = (x: number, y: number, width: number, height: number, colour: string) => {
    canvas.fillStyle = colour
    canvas.fillRect(
      Math.round((x - camera.x) * k),
      Math.round((y - camera.y) * k),
      Math.round(width * k),
      Math.round(height * k),
    )
  }
  const text = (words: string, x: number, y: number, colour: string) => {
    let left = x
    for (const letter of words) {
      const glyph = LETTERS[letter] ?? LETTERS[' ']
      for (let i = 0; i < 15; i++) {
        if (glyph[i] === '1') rect(left + (i % 3), y + Math.floor(i / 3), 1, 1, colour)
      }
      left += 4
    }
  }
  const poly = (points: [number, number][], colour: string) => {
    canvas.fillStyle = colour
    canvas.beginPath()
    points.forEach(([x, y], i) => {
      const at: [number, number] = [(x - camera.x) * k, (y - camera.y) * k]
      if (i === 0) canvas.moveTo(...at)
      else canvas.lineTo(...at)
    })
    canvas.fill()
  }
  // A figure of a player on its own grid of 32 × 44, at twice the studio's resolution.
  const figure = (
    layers: DrawnLayer[],
    x: number,
    footY: number,
    colourOf: (fill: string) => string,
    // The foot in the air: 0 is the left one, 1 the right one.
    lifted?: number,
  ) => {
    const left = Math.round((x - camera.x) * k - 16)
    const top = Math.round((footY - camera.y) * k - 44)
    for (const layer of layers) {
      const isLeg = LEG_LAYERS.includes(layer.testId)
      for (const run of layer.runs) {
        const inTheAir = isLeg && lifted === (run.x < 16 ? 0 : 1)
        canvas.fillStyle = colourOf(run.fill)
        canvas.fillRect(left + run.x, top + run.y - (inTheAir ? 3 : 0), run.width, run.height)
      }
    }
  }
  return { rect, text, poly, figure }
}

type Extra = {
  shirt: string
  pants: string
  hair: string
  skin: string
  headset?: boolean
  camera?: boolean
}

// A member of the crew, 8 × 20 studio pixels with feet at (x, y), walking.
function crewMember(pen: Pen, x: number, y: number, look: Extra, time: number, facingLeft = false) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) =>
    pen.rect(x + dx, y - 20 + dy, w, h, c)
  r(1, 0, 6, 2, look.hair)
  r(1, 2, 6, 4, look.skin)
  r(facingLeft ? 1 : 2, 3, 1, 1, C.ink)
  r(facingLeft ? 4 : 5, 3, 1, 1, C.ink)
  r(0, 6, 8, 7, look.shirt)
  if (look.headset) r(0, 2, 1, 2, C.ink)
  if (look.camera) {
    r(facingLeft ? -6 : 6, 5, 6, 4, C.casing)
    r(facingLeft ? -5 : 7, 4, 2, 1, C.red)
  }
  const step = Math.floor(time * 6) % 2
  r(1, 13, 6, 2, look.pants)
  r(1, 15, 2, 4 - (step === 0 ? 1 : 0), look.pants)
  r(5, 15, 2, 4 - (step === 1 ? 1 : 0), look.pants)
  r(1, 19, 3, 1, C.ink)
  r(4, 19, 3, 1, C.ink)
}

// One viewer seen from behind, 16 studio pixels wide, the hands up while clapping and on
// the head during an "Oooh".
function viewer(
  pen: Pen,
  x: number,
  y: number,
  place: number,
  clapping: boolean,
  ooh: boolean,
  time: number,
) {
  const shirt = AUDIENCE_SHIRTS[place % AUDIENCE_SHIRTS.length]
  const hair = AUDIENCE_HAIR[(place * 3) % AUDIENCE_HAIR.length]
  pen.rect(x + 2, y - 40, 12, 12, hair)
  pen.rect(x + 4, y - 40, 8, 2, C.rimLight)
  pen.rect(x, y - 28, 16, 16, shirt)
  if (ooh) {
    const skin = C.skin[place % C.skin.length]
    pen.rect(x - 2, y - 40, 3, 16, shirt)
    pen.rect(x + 15, y - 40, 3, 16, shirt)
    pen.rect(x - 1, y - 43, 6, 4, skin)
    pen.rect(x + 11, y - 43, 6, 4, skin)
  }
  if (clapping && Math.floor(time * 4 + place) % 2 === 0) {
    pen.rect(x - 2, y - 44, 4, 16, shirt)
    pen.rect(x + 14, y - 44, 4, 16, shirt)
    pen.rect(x - 2, y - 46, 4, 4, C.skin[place % C.skin.length])
    pen.rect(x + 14, y - 46, 4, 4, C.skin[place % C.skin.length])
  }
}

function skyline(pen: Pen, time: number) {
  const [x, y, w, h] = [90, 30, 120, 62]
  SKY.forEach((colour, band) =>
    pen.rect(x, y + (band * h) / SKY.length, w, h / SKY.length + 1, colour),
  )
  for (let i = 0; i < 22; i++) {
    if ((i + Math.floor(time * 3)) % 7 !== 0) {
      pen.rect(
        x + 3 + ((i * 53) % (w - 6)),
        y + 2 + ((i * 29) % 22),
        1,
        1,
        i % 3 ? C.star : C.white,
      )
    }
  }
  pen.rect(x + w - 24, y + 6, 8, 8, C.moon)
  pen.rect(x + w - 25, y + 7, 10, 6, C.moon)
  pen.rect(x + w - 21, y + 8, 2, 2, C.moonShade)
  const base = y + h
  TOWERS.forEach((layer, depth) => {
    for (let i = 0; i < layer.count; i++) {
      const width = layer.wide - (i % 3) * 2
      const left = x - 4 + Math.round((i * (w + 4)) / layer.count) + ((i * 7 + depth * 5) % 5)
      const height = layer.low + ((i * 17 + depth * 11) % (layer.high - layer.low))
      const top = base - height
      pen.rect(left, top, width, height, layer.colour)
      if (i % 4 === 1) pen.rect(left + 2, top - 3, width - 4, 3, layer.colour)
      for (let wy = top + 3; wy < base - 2; wy += 3) {
        for (let wx = left + 2; wx < left + width - 1; wx += 3) {
          if ((wx * 3 + wy * 7 + i + Math.floor(time * 1.5) * (depth + 1)) % 5 === 0) {
            pen.rect(wx, wy, 1, 1, layer.lit)
          }
        }
      }
    }
    if (depth === 1) {
      const tower = x + Math.round(w * 0.34)
      pen.rect(tower, base - 56, 2, 56, layer.colour)
      pen.rect(tower - 3, base - 44, 8, 5, layer.colour)
      pen.rect(tower - 1, base - 42, 4, 1, C.bulb)
      if (Math.floor(time * 2) % 2 === 0) pen.rect(tower, base - 57, 2, 1, C.red)
      const spire = x + Math.round(w * 0.7)
      pen.rect(spire, base - 52, 8, 52, layer.colour)
      pen.rect(spire + 3, base - 64, 2, 12, layer.colour)
      if (Math.floor(time * 2 + 1) % 2 === 0) pen.rect(spire + 3, base - 65, 2, 1, C.red)
    }
  })
  pen.rect(x - 2, y - 2, w + 4, 2, C.gold)
  pen.rect(x - 2, base, w + 4, 2, C.gold)
  pen.rect(x - 2, y - 2, 2, h + 4, C.gold)
  pen.rect(x + w, y - 2, 2, h + 4, C.gold)
  pen.rect(x + w / 2 - 1, y, 2, h, C.casing)
  pen.rect(x, y + Math.round(h * 0.45), w, 1, C.casing)
}

function backWall(pen: Pen, time: number) {
  WALL.forEach((colour, band) => pen.rect(0, band * 19, WORLD.width, 19, colour))
  pen.rect(0, 0, WORLD.width, 6, C.ink)
  pen.rect(0, 8, WORLD.width, 2, C.steel)
  pen.rect(0, 13, WORLD.width, 1, C.darkSteel)
  for (let x = 0; x < WORLD.width; x += 6) pen.rect(x, 10, 1, 3, C.darkSteel)
  pen.rect(30, 30, 240, 82, C.setWall)
  for (let x = 34; x < 266; x += 8) pen.rect(x, 30, 4, 82, C.slat)
  skyline(pen, time)
  const on = Math.floor(time * 1.5) % 2 === 0
  pen.rect(228, 38, 30, 11, on ? C.red : C.redDark)
  pen.text('ON AIR', 230, 41, on ? C.white : C.redDark)
}

function floor(pen: Pen) {
  for (let y = HORIZON; y < WORLD.height; y += 4)
    pen.rect(0, y, WORLD.width, 4, (y / 4) % 2 ? C.floorA : C.floorB)
  for (let x = -300; x < WORLD.width + 300; x += 24) {
    const end = x + (x - 310) * 0.9
    pen.poly(
      [
        [x, HORIZON],
        [x + 1, HORIZON],
        [end + 1, WORLD.height],
        [end, WORLD.height],
      ],
      'rgba(120, 90, 200, 0.18)',
    )
  }
}

function spotlight(pen: Pen, x: number, time: number, place: number) {
  pen.rect(x - 1, 12, 2, 4, C.darkSteel)
  pen.rect(x - 4, 16, 8, 6, C.casing)
  pen.rect(x - 3, 22, 6, 1, C.bright)
  const swing = Math.sin(time * 0.9 + place * 1.7) * 26
  pen.poly(
    [
      [x - 3, 23],
      [x + 3, 23],
      [x + swing + 18, HORIZON + 14],
      [x + swing - 18, HORIZON + 14],
    ],
    C.beam,
  )
}

function riser(pen: Pen) {
  pen.rect(36, 104, 228, 8, C.riserTop)
  pen.rect(36, 112, 228, 10, C.riserFront)
  for (let x = 40; x < 260; x += 10) if (x < 110 || x > 186) pen.rect(x, 116, 4, 2, C.bulb)
  pen.rect(112, 113, 76, 8, C.ink)
  pen.text('FRIENDSDUEL', 150 - 22, 115, C.gold)
  pen.rect(140, 96, 20, 3, C.wood)
  pen.rect(148, 99, 4, 5, C.woodDark)
  pen.rect(142, 93, 3, 3, C.white)
  pen.rect(155, 93, 3, 3, C.white)
}

function sofaBack(pen: Pen, left: number, width: number, colour: string, dark: string) {
  pen.rect(left, SEAT_LINE - 26, width, 18, colour)
  pen.rect(left + 2, SEAT_LINE - 24, width - 4, 2, dark)
}

function sofaFront(pen: Pen, left: number, width: number, colour: string, dark: string) {
  pen.rect(left - 4, SEAT_LINE - 16, 6, 12, colour)
  pen.rect(left + width - 2, SEAT_LINE - 16, 6, 12, colour)
  pen.rect(left + 2, SEAT_LINE - 8, width - 4, 4, dark)
  pen.rect(left, SEAT_LINE - 4, 3, 4, C.woodDark)
  pen.rect(left + width - 3, SEAT_LINE - 4, 3, 4, C.woodDark)
}

// Towers of light at both ends of the game area, which rise and fall with the mood of the audience.
// The wall with the game and the desks of the teams stand between them; the page shows both.
function lightTowers(pen: Pen, time: number, applause: boolean, ooh: boolean) {
  const segments = 18
  for (const [x, colour, soft, dark] of [
    [344, C.red, '#ff8a96', '#3a0a18'],
    [354, C.red, '#ff8a96', '#3a0a18'],
    [556, C.blue, '#8accff', '#08264a'],
    [566, C.blue, '#8accff', '#08264a'],
  ] as const) {
    const swing = Math.sin(time * (applause ? 9 : 2) + x) * (applause ? 0.25 : 0.12)
    const lit = segments * ((applause ? 0.75 : ooh ? 0.2 : 0.55) + swing)
    pen.rect(x, 38, 8, segments * 4 + 2, C.ink)
    for (let i = 0; i < segments; i++) {
      const at = i < lit ? (i % 3 === 2 ? soft : colour) : dark
      pen.rect(x + 1, 38 + segments * 4 - 3 - i * 4, 6, 3, at)
    }
  }
}

function audience(pen: Pen, time: number, clapping: boolean, ooh: boolean) {
  for (let place = 0; place < 40; place++) {
    viewer(pen, place * 17 - 20, 182, place, clapping && place % 3 !== 0, ooh, time + place * 0.13)
  }
}

/** Paints the studio as the camera of the scene sees it. */
export function paintStudio(canvas: Canvas, scene: StudioScene) {
  const pen = penFor(canvas, scene.camera)
  const time = scene.time
  backWall(pen, time)
  floor(pen)
  // Behind the set: a stagehand with headset and a camerawoman behind the desks.
  crewMember(
    pen,
    20 + ((time * 14) % 300),
    104,
    {
      shirt: C.crewShirt,
      pants: C.crewPants,
      hair: AUDIENCE_HAIR[0],
      skin: C.skin[2],
      headset: true,
    },
    time,
  )
  crewMember(
    pen,
    600 - ((time * 10) % 260),
    98,
    {
      shirt: C.crewShirt,
      pants: C.crewPants,
      hair: AUDIENCE_HAIR[2],
      skin: C.skin[0],
      camera: true,
    },
    time + 0.3,
    true,
  )
  ;[60, 140, 220, 300, 380, 460, 540, 600].forEach((x, place) => spotlight(pen, x, time, place))
  lightTowers(pen, time, scene.applause, scene.ooh ?? false)
  riser(pen)
  const sofas = [
    { side: SOFA.red, figures: scene.seated.red, colour: C.redSofa, dark: C.redSofaDark },
    { side: SOFA.blue, figures: scene.seated.blue, colour: C.blueSofa, dark: C.blueSofaDark },
  ]
  for (const { side, figures, colour, dark } of sofas) {
    sofaBack(pen, side.left, side.width, colour, dark)
    seatsOf(figures.length, side.left, side.width).forEach((x, place) =>
      pen.figure(figures[place], x, SEAT_LINE - 3, scene.colourOf),
    )
    sofaFront(pen, side.left, side.width, colour, dark)
  }
  scene.standing?.forEach(({ figure, at, walking }, place) => {
    const lifted = walking ? (Math.floor(time * 6) + place) % 2 : undefined
    pen.figure(figure, at.x, at.y, scene.colourOf, lifted)
  })
  audience(pen, time, scene.applause, scene.ooh ?? false)
}
