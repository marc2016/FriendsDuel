// Every figure is drawn on the same grid of square pixels; one unit of the SVG viewBox is one
// pixel of the figure.
export const GRID_WIDTH = 32
export const GRID_HEIGHT = 44

// A mask is a block of text rows, one character per pixel, placed with its top left corner at
// (x, y) of the grid. A character names the colour role of its pixel ('.' leaves it empty); a
// lower-case letter is the shade tone of its upper-case role.
export type Mask = { x: number; y: number; rows: readonly string[] }

export type Pixel = { x: number; y: number; role: string }

export const EMPTY = '.'
export const OUTLINE = 'O'

export function pixelsOf({ x, y, rows }: Mask): Pixel[] {
  return rows.flatMap((row, line) =>
    [...row].flatMap((role, column) =>
      role === EMPTY ? [] : [{ x: x + column, y: y + line, role }],
    ),
  )
}

// A solid part gets a one-pixel outline along every edge of its shape and a shade tone on the
// inner pixels that touch the outline to their right or below. Pixels the mask names explicitly
// keep their role.
export function solid(mask: Mask): Pixel[] {
  const pixels = pixelsOf(mask)
  const inShape = new Set(pixels.map(({ x, y }) => `${x},${y}`))
  const isEdge = ({ x, y }: { x: number; y: number }) =>
    [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ].some(([nx, ny]) => !inShape.has(`${nx},${ny}`))
  const outlined = new Set(
    pixels
      .filter((pixel) => pixel.role === OUTLINE || isEdge(pixel))
      .map(({ x, y }) => `${x},${y}`),
  )
  return pixels.map((pixel) => {
    const { x, y, role } = pixel
    if (outlined.has(`${x},${y}`)) {
      return { x, y, role: OUTLINE }
    }
    const touchesOutline = outlined.has(`${x + 1},${y}`) || outlined.has(`${x},${y + 1}`)
    return touchesOutline && role === role.toUpperCase()
      ? { x, y, role: role.toLowerCase() }
      : pixel
  })
}

export function rectangle(x: number, y: number, width: number, height: number, role: string) {
  return { x, y, rows: Array.from({ length: height }, () => role.repeat(width)) }
}

// The same mask seen in a mirror, around the middle of the grid between columns 15 and 16.
export function mirrored({ x, y, rows }: Mask): Mask {
  const width = Math.max(...rows.map((row) => row.length))
  return {
    x: GRID_WIDTH - x - width,
    y,
    rows: rows.map((row) => [...row.padEnd(width, EMPTY)].reverse().join('')),
  }
}
