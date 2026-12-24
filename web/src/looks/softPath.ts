import { drawRound, outlinesOf } from './softPixels'

/**
 * The outline of the filled cells of a small pixel drawing as an SVG path with round corners, one
 * unit for each cell. Cells that touch only at a corner stay apart.
 */
export function softPath(rows: string[], filled: (cell: string) => boolean) {
  const cells = rows.flatMap((row) => [...row].map((cell) => (filled(cell) ? 1 : 0)))
  const outlines = outlinesOf({ data: cells, width: rows[0].length, height: rows.length })
  let path = ''
  const pen = {
    moveTo: (x: number, y: number) => (path += `M${x} ${y}`),
    lineTo: (x: number, y: number) => (path += `L${x} ${y}`),
    quadraticCurveTo: (cornerX: number, cornerY: number, x: number, y: number) =>
      (path += `Q${cornerX} ${cornerY} ${x} ${y}`),
    closePath: () => (path += 'Z'),
  }
  outlines.get(1)?.forEach((corners) => drawRound(pen, corners, 1))
  return path
}
