/** The sheet every device draws on, whatever the size of its screen. */
export const SHEET_WIDTH = 1000
export const SHEET_HEIGHT = 750

/** The pen colours of the drawing pad, the same in every look so a picture looks alike everywhere. */
export const PEN_COLOURS = [
  { tool: '0', name: 'Schwarz', colour: '#1b1b1f' },
  { tool: '1', name: 'Rot', colour: '#e3342f' },
  { tool: '2', name: 'Blau', colour: '#1f5fd6' },
  { tool: '3', name: 'Grün', colour: '#2f9e44' },
  { tool: '4', name: 'Gelb', colour: '#f2c200' },
  { tool: '5', name: 'Braun', colour: '#8a5a2b' },
] as const

export const ERASER = 'e'
export const PAPER = '#ffffff'
export const PEN_WIDTH = 7
export const ERASER_WIDTH = PEN_WIDTH * 3
/** The most points the server takes in one piece of a stroke. */
export const MAX_POINTS_PER_PIECE = 400

export type Point = readonly [number, number]

export type Stroke = { id: number; tool: string; points: Point[] }

const PIECE = /^(\d+):([0-5e]):((?:[0-9a-z]{4})+)$/

function decodePoints(text: string): Point[] {
  const points: Point[] = []
  for (let at = 0; at + 4 <= text.length; at += 4) {
    points.push([parseInt(text.slice(at, at + 2), 36), parseInt(text.slice(at + 2, at + 4), 36)])
  }
  return points
}

/** Reads a piece of a stroke in the form "<stroke>:<tool>:<points>", or nothing if it is not one. */
export function readPiece(text: string): Stroke | undefined {
  const match = PIECE.exec(text)
  if (!match) {
    return undefined
  }
  return { id: Number(match[1]), tool: match[2], points: decodePoints(match[3]) }
}

function coordinate(value: number, highest: number) {
  return Math.round(Math.min(highest, Math.max(0, value)))
    .toString(36)
    .padStart(2, '0')
}

export function encodePoints(points: readonly Point[]) {
  return points.map(([x, y]) => coordinate(x, SHEET_WIDTH) + coordinate(y, SHEET_HEIGHT)).join('')
}

export function pieceText(id: number, tool: string, points: readonly Point[]) {
  return `${id}:${tool}:${encodePoints(points)}`
}

/** Puts pieces together into strokes: a piece of a stroke already there continues it. */
export function strokesOf(pieces: readonly string[]): Stroke[] {
  const strokes: Stroke[] = []
  const byId = new Map<number, Stroke>()
  for (const text of pieces) {
    const piece = readPiece(text)
    if (!piece) {
      continue
    }
    const known = byId.get(piece.id)
    if (known) {
      known.points.push(...piece.points)
    } else {
      const stroke = { ...piece, points: [...piece.points] }
      byId.set(piece.id, stroke)
      strokes.push(stroke)
    }
  }
  return strokes
}

/**
 * The drawer's own strokes are ahead of what came back from the server: for each stroke the
 * longer of both counts, in the order of the strokes.
 */
export function mergedStrokes(fromServer: readonly Stroke[], own: readonly Stroke[]): Stroke[] {
  const byId = new Map<number, Stroke>()
  for (const stroke of [...fromServer, ...own]) {
    const known = byId.get(stroke.id)
    if (!known || stroke.points.length > known.points.length) {
      byId.set(stroke.id, stroke)
    }
  }
  return [...byId.values()].sort((one, other) => one.id - other.id)
}

export function colourOf(tool: string) {
  return PEN_COLOURS.find((pen) => pen.tool === tool)?.colour ?? PAPER
}
