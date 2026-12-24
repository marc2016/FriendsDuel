import type { CountryOutlinesView } from '@/generated/messages'
import { OUTLINE_PALETTE as COLOURS } from '@/looks/outlinePalette'

// The size of every map, as in OutlineMap.java.
export const MAP_COLUMNS = 200
export const MAP_ROWS = 150

export type MapPicture = Pick<CountryOutlinesView, 'outline' | 'land' | 'borders'> & {
  place: { x: number; y: number } | null
  solved: boolean
}

/** The cells of a layer from its run lengths, which begin with the cells that are not set. */
export function cellsOf(layer: string | null) {
  const cells = new Uint8Array(MAP_COLUMNS * MAP_ROWS)
  let at = 0
  for (const [index, run] of (layer ?? '').split(' ').entries()) {
    const length = Number(run)
    if (index % 2 === 1) cells.fill(1, at, at + length)
    at += length
  }
  return cells
}

/** Whether a set cell lies at the rim of its layer; the end of the map is no rim. */
export function isRim(cells: Uint8Array, x: number, y: number) {
  return [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ].some(
    ([column, row]) =>
      column >= 0 &&
      row >= 0 &&
      column < MAP_COLUMNS &&
      row < MAP_ROWS &&
      cells[row * MAP_COLUMNS + column] === 0,
  )
}

export function drawMap(context: CanvasRenderingContext2D, picture: MapPicture) {
  const shape = cellsOf(picture.outline)
  const rect = (x: number, y: number, width: number, height: number, colour: string) => {
    context.fillStyle = colour
    context.fillRect(x, y, width, height)
  }
  if (picture.land === null) {
    rect(0, 0, MAP_COLUMNS, MAP_ROWS, COLOURS.radar)
    for (let x = 0; x < MAP_COLUMNS; x += 15) rect(x, 0, 1, MAP_ROWS, COLOURS.radarLine)
    for (let y = 0; y < MAP_ROWS; y += 15) rect(0, y, MAP_COLUMNS, 1, COLOURS.radarLine)
  } else {
    rect(0, 0, MAP_COLUMNS, MAP_ROWS, COLOURS.sea)
    for (let y = 3; y < MAP_ROWS; y += 9) {
      for (let x = (y % 2) * 7 + 2; x < MAP_COLUMNS; x += 15) rect(x, y, 3, 1, COLOURS.wave)
    }
  }
  const land = cellsOf(picture.land)
  const borders = cellsOf(picture.borders)
  const [edge, fill, stripe] = picture.solved
    ? [COLOURS.solvedEdge, COLOURS.solvedShape, COLOURS.solvedStripe]
    : [COLOURS.edge, COLOURS.shape, COLOURS.stripe]
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLUMNS; x++) {
      const at = y * MAP_COLUMNS + x
      if (shape[at]) {
        rect(x, y, 1, 1, isRim(shape, x, y) ? edge : (x + y) % 5 === 0 ? stripe : fill)
      } else if (land[at]) {
        rect(x, y, 1, 1, borders[at] || isRim(land, x, y) ? COLOURS.border : COLOURS.land)
      }
    }
  }
  if (picture.place) {
    const { x, y } = picture.place
    rect(x - 3, y - 3, 7, 7, COLOURS.ink)
    rect(x - 2, y - 2, 5, 5, COLOURS.place)
    rect(x - 2, y - 2, 5, 1, COLOURS.placeLight)
  }
}
