// Trickfilm shows the pictures of the games that are drawn from pixels with round shapes. Every
// patch of one colour gets a smooth outline: corners become round, and steps become a curve. Two
// patches side by side share the line between them, so nothing gapes.

type Pixels = { data: ArrayLike<number>; width: number; height: number }
export type Point = { x: number; y: number }

/** How far a corner is cut at most, in drawn pixels, and how far where the line goes on in steps. */
const ROUND = 3
const LONGEST_STEP = 14
const MOST_POINTS = 4_000_000
const FINEST = 4

/** How many points of the soft picture one drawn pixel gets along each side. */
export function finenessOf(width: number, height: number) {
  return Math.max(2, Math.min(FINEST, Math.floor(Math.sqrt(MOST_POINTS / (width * height)))))
}

/** The four ways to go along the edges, clockwise: right, down, left, up. */
const WAYS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const

/** The corners of the outlines of all patches, by colour; the patch lies on the right of its line. */
export function outlinesOf({ data, width, height }: Pixels) {
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? -1 : data[y * width + x]
  const seen = new Uint8Array(width * height)
  const outlines = new Map<number, Point[][]>()
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const colour = at(x, y)
      // Every outline has an upper edge that nobody has walked along yet.
      if (seen[y * width + x] || at(x, y - 1) === colour) continue
      const corners = walkAround(x, y, colour, at, (cellX, cellY) => {
        seen[cellY * width + cellX] = 1
      })
      const known = outlines.get(colour)
      if (known) known.push(corners)
      else outlines.set(colour, [corners])
    }
  }
  return outlines
}

function walkAround(
  startX: number,
  startY: number,
  colour: number,
  at: (x: number, y: number) => number,
  passed: (x: number, y: number) => void,
) {
  const corners: Point[] = []
  let x = startX
  let y = startY
  let way = 0
  do {
    if (way === 0) passed(x, y)
    x += WAYS[way][0]
    y += WAYS[way][1]
    // The cells ahead of the point that was reached, to the right and to the left of the way.
    const right = at(x - (way === 1 || way === 2 ? 1 : 0), y - (way > 1 ? 1 : 0))
    const left = at(x - (way === 2 || way === 3 ? 1 : 0), y - (way === 0 || way === 3 ? 1 : 0))
    const turn = right !== colour ? 1 : left === colour ? 3 : 0
    if (turn) corners.push({ x, y })
    way = (way + turn) % 4
  } while (x !== startX || y !== startY || way !== 0)
  return corners
}

type Pen = {
  moveTo: (x: number, y: number) => void
  lineTo: (x: number, y: number) => void
  quadraticCurveTo: (cornerX: number, cornerY: number, x: number, y: number) => void
  closePath: () => void
}

/** Draws one outline with its corners cut round, at most by `round`. */
export function drawRound(pen: Pen, corners: Point[], round = ROUND) {
  const many = corners.length
  const turnAt = (index: number) => {
    const before = corners[(index + many - 1) % many]
    const { x, y } = corners[index % many]
    const after = corners[(index + 1) % many]
    return (x - before.x) * (after.y - y) - (y - before.y) * (after.x - x) > 0
  }
  /** The place on the way from one corner to its neighbour where the curve of the corner ends. */
  const towards = (from: number, to: number): [number, number] => {
    const corner = corners[from % many]
    const other = corners[to % many]
    const long = Math.abs(other.x - corner.x) + Math.abs(other.y - corner.y)
    const most = turnAt(from) === turnAt(to) ? round : Math.max(round, LONGEST_STEP / 2)
    const share = Math.min(0.5, most / long)
    return [corner.x + (other.x - corner.x) * share, corner.y + (other.y - corner.y) * share]
  }
  corners.forEach(({ x, y }, index) => {
    const start = towards(index, index + many - 1)
    if (index === 0) pen.moveTo(...start)
    else pen.lineTo(...start)
    pen.quadraticCurveTo(x, y, ...towards(index, index + 1))
  })
  pen.closePath()
}

/** Whether this device shows the look whose pictures are soft. */
export function softPictures() {
  return document.documentElement.dataset.look === 'animated'
}

type Size = { width: number; height: number }
type Draw = (context: CanvasRenderingContext2D) => void

/**
 * Draws a picture of pixels on the canvas, with round shapes if `soft`. Gives back a context that
 * still counts in drawn pixels, for what comes on top, or nothing where the browser has none.
 */
export function drawPicture(
  canvas: HTMLCanvasElement | null,
  { width, height }: Size,
  soft: boolean,
  draw: Draw,
) {
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return undefined
  const fineness = soft ? finenessOf(width, height) : 1
  canvas.width = width * fineness
  canvas.height = height * fineness
  if (!soft) {
    draw(context)
    context.resetTransform()
    return context
  }
  const small = document.createElement('canvas')
  small.width = width
  small.height = height
  const pixels = small.getContext('2d', { willReadFrequently: true })!
  draw(pixels)
  const { data } = pixels.getImageData(0, 0, width, height)
  context.scale(fineness, fineness)
  // Where three colours meet a little gap stays between the round shapes; the pixels fill it.
  context.imageSmoothingEnabled = false
  context.drawImage(small, 0, 0)
  context.imageSmoothingEnabled = true
  const outlines = [...outlinesOf({ data: new Uint32Array(data.buffer), width, height })]
  // The clear parts come last, so that they cut the corners off everything.
  outlines.sort(([one], [other]) => (other >>> 24) - (one >>> 24))
  for (const [colour, patches] of outlines) {
    context.beginPath()
    patches.forEach((corners) => drawRound(context, corners))
    const opacity = colour >>> 24
    if (opacity < 255) {
      context.globalCompositeOperation = 'destination-out'
      context.fillStyle = 'black'
      context.fill()
      context.globalCompositeOperation = 'source-over'
    }
    if (opacity > 0) {
      const channels = [colour & 255, (colour >>> 8) & 255, (colour >>> 16) & 255]
      context.fillStyle = `rgba(${channels.join(', ')}, ${opacity / 255})`
      context.fill()
    }
  }
  return context
}
