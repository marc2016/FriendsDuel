import type { CountryOutlinesView } from '@/generated/messages'
import { OUTLINE_PALETTE as COLOURS } from '@/looks/outlinePalette'
import { drawRound, outlinesOf } from '@/looks/softPixels'

// The size of every map, as in OutlineMap.java.
export const MAP_COLUMNS = 200
export const MAP_ROWS = 150

/** How many points of the soft map one cell gets along each side. */
export const SOFT_FINENESS = 5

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

/** The map for Trickfilm: the same cells with round coasts and borders, and even stripes. */
export function drawSoftMap(context: CanvasRenderingContext2D, picture: MapPicture) {
  context.setTransform(SOFT_FINENESS, 0, 0, SOFT_FINENESS, 0, 0)
  context.lineJoin = 'round'
  context.lineCap = 'round'
  const line = (width: number, colour: string, draw: () => void) => {
    context.beginPath()
    draw()
    context.lineWidth = width
    context.strokeStyle = colour
    context.stroke()
  }
  const around = (cells: Uint8Array) => {
    const outlines = outlinesOf({ data: cells, width: MAP_COLUMNS, height: MAP_ROWS }).get(1)
    outlines?.forEach((corners) => drawRound(context, corners))
  }
  const patch = (cells: Uint8Array, colour: string) => {
    context.beginPath()
    around(cells)
    context.fillStyle = colour
    context.fill()
  }

  context.fillStyle = picture.land === null ? COLOURS.radar : COLOURS.sea
  context.fillRect(0, 0, MAP_COLUMNS, MAP_ROWS)
  if (picture.land === null) {
    line(0.5, COLOURS.radarLine, () => {
      for (let x = 15; x < MAP_COLUMNS; x += 15) {
        context.moveTo(x, 0)
        context.lineTo(x, MAP_ROWS)
      }
      for (let y = 15; y < MAP_ROWS; y += 15) {
        context.moveTo(0, y)
        context.lineTo(MAP_COLUMNS, y)
      }
    })
  } else {
    line(0.8, COLOURS.wave, () => {
      for (let y = 5; y < MAP_ROWS; y += 9) {
        for (let x = (y % 2) * 7 + 2; x < MAP_COLUMNS; x += 15) {
          context.moveTo(x, y)
          context.quadraticCurveTo(x + 2, y - 1.6, x + 4, y)
        }
      }
    })
    const land = cellsOf(picture.land)
    patch(land, COLOURS.land)
    line(0.8, COLOURS.border, () => around(land))
    const borders = cellsOf(picture.borders)
    patch(borders, COLOURS.border)
    // Joins the cells of a border that touch only at a corner.
    line(0.7, COLOURS.border, () => around(borders))
  }

  const shape = cellsOf(picture.outline)
  const [edge, fill, stripe] = picture.solved
    ? [COLOURS.solvedEdge, COLOURS.solvedShape, COLOURS.solvedStripe]
    : [COLOURS.edge, COLOURS.shape, COLOURS.stripe]
  patch(shape, fill)
  context.save()
  context.beginPath()
  around(shape)
  context.clip()
  line(0.9, stripe, () => {
    for (let x = 0; x < MAP_COLUMNS + MAP_ROWS; x += 5) {
      context.moveTo(x, 0)
      context.lineTo(x - MAP_ROWS, MAP_ROWS)
    }
  })
  context.restore()
  line(1.5, edge, () => around(shape))

  if (picture.place) {
    const { x, y } = picture.place
    const dot = (radius: number, colour: string, up = 0) => {
      context.beginPath()
      context.arc(x + 0.5 - up, y + 0.5 - up, radius, 0, 2 * Math.PI)
      context.fillStyle = colour
      context.fill()
    }
    dot(3.6, COLOURS.ink)
    dot(2.7, COLOURS.place)
    dot(0.9, COLOURS.placeLight, 0.8)
  }
}
