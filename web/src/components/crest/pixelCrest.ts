// The FriendsDuel crest drawn in pixels (idea A of issue #71): the shield of the vector crest,
// red and blue with a gold stripe, an octagonal VS medal, a banner with pixel letters and three
// big five-pointed stars that sit half on the rim. Everything lies on whole cells of a 64-wide
// grid, nothing is round. Each part is a layer of rows, one character per cell:
// g gold, h light gold, l dark gold, r red, R light red, b blue, B light blue, i ink, '.' empty.

export type CrestShape = 'full' | 'compact'
export type CrestLayer = { part: 'shield' | 'medal' | 'banner' | 'star'; rows: string[] }

export const CREST_GRID_WIDTH = 64
const FULL_HEIGHT = 66
const COMPACT_HEIGHT = 66
// One grid cell covers this many units of the vector crest (200 units wide).
const UNIT = 200 / 60
const SHIFT_X = -(CREST_GRID_WIDTH * UNIT - 200) / 2

export type Point = [number, number]
type Cells = Map<string, string>

// ---------- shapes ----------

// The outlines of the vector crest, with their curves cut into short straight pieces.
function quadratic(from: Point, control: Point, to: Point): Point[] {
  return Array.from({ length: 24 }, (_, step) => {
    const t = (step + 1) / 24
    const a = (1 - t) * (1 - t)
    const b = 2 * (1 - t) * t
    const c = t * t
    return [a * from[0] + b * control[0] + c * to[0], a * from[1] + b * control[1] + c * to[1]]
  })
}

export function shieldOutline(inset: number): Point[] {
  // inset 0: the outer gold rim, inset 10: the field inside it (as in the vector crest)
  const k = inset / 10
  const lerp = (outer: number, inner: number) => outer + (inner - outer) * k
  const start: Point = [lerp(28, 38), lerp(48, 58)]
  const topControl: Point = [100, lerp(34, 46)]
  const topEnd: Point = [lerp(172, 162), lerp(48, 58)]
  const sideEnd: Point = [lerp(170, 160), lerp(124, 123)]
  const rightControl: Point = [lerp(164, 155), lerp(178, 170)]
  const tip: Point = [100, lerp(218, 205)]
  const leftControl: Point = [lerp(36, 45), lerp(178, 170)]
  const leftEnd: Point = [lerp(30, 40), lerp(124, 123)]
  return [
    start,
    ...quadratic(start, topControl, topEnd),
    sideEnd,
    ...quadratic(sideEnd, rightControl, tip),
    ...quadratic(tip, leftControl, leftEnd),
  ]
}

function inside(polygon: Point[], [x, y]: Point) {
  let hit = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

function cellsOf(height: number, test: (x: number, y: number) => boolean): Point[] {
  const cells: Point[] = []
  for (let y = 0; y < height; y++)
    for (let x = 0; x < CREST_GRID_WIDTH; x++) if (test(x, y)) cells.push([x, y])
  return cells
}

// Cells of a vector outline: a cell belongs to it when its middle lies inside.
function rasterise(polygon: Point[], height: number) {
  return cellsOf(height, (x, y) => inside(polygon, [(x + 0.5) * UNIT + SHIFT_X, (y + 0.5) * UNIT]))
}

const key = (x: number, y: number) => `${x},${y}`

function grow(cells: Point[]): Point[] {
  const seen = new Set(cells.map(([x, y]) => key(x, y)))
  const grown = [...cells]
  for (const [x, y] of cells)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (!seen.has(key(x + dx, y + dy))) {
        seen.add(key(x + dx, y + dy))
        grown.push([x + dx, y + dy])
      }
    }
  return grown
}

function paint(layer: Cells, cells: Point[], tone: string | ((x: number, y: number) => string)) {
  for (const [x, y] of cells) layer.set(key(x, y), typeof tone === 'string' ? tone : tone(x, y))
}

// A part with a one-cell ink contour around it.
function outlined(layer: Cells, cells: Point[], tone: string | ((x: number, y: number) => string)) {
  paint(layer, grow(cells), 'i')
  paint(layer, cells, tone)
}

// ---------- pixel letters ----------

const LETTERS_5x7: Record<string, string[]> = {
  V: ['10001', '10001', '10001', '10001', '01010', '01010', '00100'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
}
const LETTERS_4x5: Record<string, string[]> = {
  F: ['1111', '1000', '1110', '1000', '1000'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  I: ['111', '010', '010', '010', '111'],
  E: ['1111', '1000', '1110', '1000', '1111'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  D: ['1110', '1001', '1001', '1001', '1110'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  L: ['1000', '1000', '1000', '1000', '1111'],
}

// The cells of a word; bold doubles every column, so strokes are two cells wide.
function word(text: string, letters: Record<string, string[]>, bold: boolean) {
  const cells: Point[] = []
  let left = 0
  for (const letter of text) {
    const rows = letters[letter]
    rows.forEach((row, y) =>
      [...row].forEach((bit, x) => {
        if (bit !== '1') return
        cells.push([left + x, y])
        if (bold) cells.push([left + x + 1, y])
      }),
    )
    left += rows[0].length + (bold ? 1 : 0) + 1
  }
  return { cells, width: left - 1 }
}

const moved = (cells: Point[], dx: number, dy: number): Point[] =>
  cells.map(([x, y]) => [x + dx, y + dy])

// ---------- the parts ----------

const MIDDLE = CREST_GRID_WIDTH / 2

function shield(height: number): Cells {
  const layer: Cells = new Map()
  const rim = rasterise(shieldOutline(0), height)
  const field = new Set(rasterise(shieldOutline(10), height).map(([x, y]) => key(x, y)))
  outlined(layer, rim, 'g')
  paint(
    layer,
    rim.filter(([x, y]) => field.has(key(x, y))),
    (x, y) => {
      if (Math.abs(x + 0.5 - MIDDLE) < 2) return 'g'
      if (x < MIDDLE) return x + y < 34 ? 'R' : 'r'
      return y < 14 && x < 44 ? 'B' : 'b'
    },
  )
  return layer
}

const MEDAL_Y = Math.round(118 / UNIT)

function octagon(radius: number, height: number) {
  return cellsOf(height, (x, y) => {
    const dx = Math.abs(x + 0.5 - MIDDLE)
    const dy = Math.abs(y + 0.5 - MEDAL_Y)
    return dx <= radius && dy <= radius && dx + dy <= radius * 1.42
  })
}

function medal(height: number): Cells {
  const layer: Cells = new Map()
  outlined(layer, octagon(10.5, height), 'g')
  paint(layer, octagon(7.5, height), 'i')
  const vs = word('VS', LETTERS_5x7, true)
  paint(layer, moved(vs.cells, Math.round(MIDDLE - vs.width / 2), Math.round(MEDAL_Y - 3.5)), 'g')
  return layer
}

const BANNER_Y = Math.round(168 / UNIT)
const BANNER_HEIGHT = 11

function banner(height: number): Cells {
  const layer: Cells = new Map()
  const cloth = cellsOf(height, (x, y) => {
    if (y < BANNER_Y || y >= BANNER_Y + BANNER_HEIGHT) return false
    // the swallowtail at both ends, in steps
    const notch = Math.max(0, 4 - Math.abs(y - (BANNER_Y + BANNER_HEIGHT / 2 - 0.5)) - 0.5)
    return x >= 1 + notch && x <= CREST_GRID_WIDTH - 2 - notch
  })
  outlined(layer, cloth, (_, y) =>
    y === BANNER_Y ? 'h' : y === BANNER_Y + BANNER_HEIGHT - 1 ? 'l' : 'g',
  )
  const name = word('FRIENDSDUEL', LETTERS_4x5, false)
  paint(layer, moved(name.cells, Math.round(MIDDLE - name.width / 2), BANNER_Y + 3), 'i')
  return layer
}

export const CREST_STARS = [
  { x: 14, y: 16, size: 7.5 },
  { x: MIDDLE, y: 11, size: 10 },
  { x: CREST_GRID_WIDTH - 14, y: 16, size: 7.5 },
]

function star({ x: sx, y: sy, size }: (typeof CREST_STARS)[number], height: number): Cells {
  const corners: Point[] = Array.from({ length: 10 }, (_, corner) => {
    const radius = corner % 2 === 0 ? size : size * 0.5
    const angle = (Math.PI / 5) * corner - Math.PI / 2
    return [sx + radius * Math.cos(angle), sy + radius * Math.sin(angle)]
  })
  const layer: Cells = new Map()
  outlined(
    layer,
    cellsOf(height, (x, y) => inside(corners, [x + 0.5, y + 0.5])),
    (_, y) => (y < sy - size * 0.2 ? 'h' : y > sy + size * 0.35 ? 'l' : 'g'),
  )
  return layer
}

function rowsOf(layer: Cells, height: number): string[] {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: CREST_GRID_WIDTH }, (_, x) => layer.get(key(x, y)) ?? '.').join(''),
  )
}

// The layers from back to front.
export function crestLayers(shape: CrestShape): CrestLayer[] {
  const height = crestHeight(shape)
  const layers: CrestLayer[] = [
    { part: 'shield', rows: rowsOf(shield(height), height) },
    { part: 'medal', rows: rowsOf(medal(height), height) },
  ]
  if (shape === 'full') layers.push({ part: 'banner', rows: rowsOf(banner(height), height) })
  for (const place of CREST_STARS)
    layers.push({ part: 'star', rows: rowsOf(star(place, height), height) })
  return layers
}

export function crestHeight(shape: CrestShape) {
  return shape === 'full' ? FULL_HEIGHT : COMPACT_HEIGHT
}

// All layers laid over each other.
export function crestRows(shape: CrestShape): string[] {
  const layers = crestLayers(shape)
  return layers[0].rows.map((_, y) =>
    Array.from({ length: CREST_GRID_WIDTH }, (_, x) =>
      layers.reduce((cell, layer) => (layer.rows[y][x] === '.' ? cell : layer.rows[y][x]), '.'),
    ).join(''),
  )
}
