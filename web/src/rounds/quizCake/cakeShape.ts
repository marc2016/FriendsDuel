/** The colours of the pieces, in the order of the topics. */
export const PIECE_COLOURS = ['#ff3b4f', '#ffd23f', '#3fdc7a', '#2fa8ff', '#ff9a3f', '#c06bff']

const CREAM = '#f4f0ff'
const EMPTY = '#322654'
const OUTLINE = '#0b0716'

/** The width and height of the pixel cake in pixels. */
export const CAKE_GRID = 30
const CENTRE = (CAKE_GRID - 1) / 2
const OUTER = 14.6
const CRUST = 12.7
const CORE = 3
const FULL_TURN = Math.PI * 2

export type CakeState = {
  /** How many pieces the cake has. */
  pieces: number
  owned: number[]
  /** The piece the question is about, striped until somebody has it. */
  current?: number | null
}

function colourAt(x: number, y: number, { pieces, owned, current }: CakeState) {
  const dx = x - CENTRE
  const dy = y - CENTRE
  const radius = Math.hypot(dx, dy)
  if (radius > OUTER) return undefined
  const turn = ((Math.atan2(dy, dx) + Math.PI * 2.5) % FULL_TURN) / FULL_TURN
  const piece = Math.min(Math.floor(turn * pieces), pieces - 1)
  const along = turn * pieces - piece
  const toTheCut = (Math.min(along, 1 - along) * radius * FULL_TURN) / pieces
  if (radius > OUTER - 0.7 || (pieces > 1 && toTheCut < 0.55)) return OUTLINE
  if (owned.includes(piece)) {
    const sprinkle = (x * 7 + y * 11) % 23 === 0
    return radius > CRUST || radius < CORE || sprinkle ? CREAM : PIECE_COLOURS[piece]
  }
  return piece === current && (x + y) % 4 < 2 ? PIECE_COLOURS[piece] : EMPTY
}

/** The pixels of the cake as one path for each colour. */
export function cakePaths(cake: CakeState): [colour: string, path: string][] {
  const paths = new Map<string, string>()
  for (let y = 0; y < CAKE_GRID; y++) {
    for (let x = 0; x < CAKE_GRID;) {
      const colour = colourAt(x, y, cake)
      const start = x
      do x++
      while (x < CAKE_GRID && colourAt(x, y, cake) === colour)
      if (colour) {
        const width = x - start
        paths.set(colour, `${paths.get(colour) ?? ''}M${start} ${y}h${width}v1h-${width}z`)
      }
    }
  }
  return [...paths]
}

const MIDDLE = CAKE_GRID / 2
const ROUND_CRUST = 12.4

function onCircle(radius: number, turn: number) {
  const angle = turn * FULL_TURN - Math.PI / 2
  return `${(MIDDLE + radius * Math.cos(angle)).toFixed(2)} ${(MIDDLE + radius * Math.sin(angle)).toFixed(2)}`
}

function disc(radius: number) {
  return `M${onCircle(radius, 0)}A${radius} ${radius} 0 1 1 ${onCircle(radius, 0.5)}A${radius} ${radius} 0 1 1 ${onCircle(radius, 0)}z`
}

/** The same cake with smooth edges; later paths lie on top of earlier ones. */
export function roundCakePaths({
  pieces,
  owned,
  current,
}: CakeState): [colour: string, path: string][] {
  const gap = 0.006
  const slice = (piece: number, radius: number) => {
    const from = piece / pieces + gap
    const to = (piece + 1) / pieces - gap
    return `M${MIDDLE} ${MIDDLE}L${onCircle(radius, from)}A${radius} ${radius} 0 0 1 ${onCircle(radius, to)}z`
  }
  const paths: [string, string][] = [[OUTLINE, disc(OUTER)]]
  for (let piece = 0; piece < pieces; piece++) {
    if (owned.includes(piece)) {
      paths.push(
        [CREAM, slice(piece, OUTER - 0.7)],
        [PIECE_COLOURS[piece], slice(piece, ROUND_CRUST)],
      )
    } else {
      paths.push([EMPTY, slice(piece, OUTER - 0.7)])
      // The piece in play shows its colour as a smaller slice.
      if (piece === current) paths.push([PIECE_COLOURS[piece], slice(piece, OUTER / 2)])
    }
  }
  return [...paths, [CREAM, disc(CORE)]]
}
