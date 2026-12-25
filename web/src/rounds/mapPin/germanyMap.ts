import { pathAround } from '@/looks/softPath'
import { outlinesOf } from '@/looks/softPixels'
import grid from '@/rounds/mapPin/germanyGrid.json'

export type MapPosition = { latitude: number; longitude: number }

export const COLUMNS = grid.columns
export const ROWS = grid.rows.length
export const MAP_RATIO = COLUMNS / ROWS

const { west, east, north, south } = grid.bounds
const SHADES = grid.shades as Record<string, number>

/** Where a position lies on the map, as shares of its width and height. */
export function placeOnMap({ latitude, longitude }: MapPosition) {
  return { x: (longitude - west) / (east - west), y: (north - latitude) / (north - south) }
}

/** The position at these shares of the width and height, never beyond the edge of the map. */
export function positionOnMap(x: number, y: number): MapPosition {
  const within = (share: number) => Math.min(1, Math.max(0, share))
  return {
    latitude: rounded(north - within(y) * (north - south)),
    longitude: rounded(west + within(x) * (east - west)),
  }
}

const rounded = (degrees: number) => Number(degrees.toFixed(4))

/** The form in which the server reads a position. */
export const asText = ({ latitude, longitude }: MapPosition) =>
  `${latitude.toFixed(4)} ${longitude.toFixed(4)}`

const letterAt = (column: number, row: number) => (grid.rows[row]?.[column] ?? '.').toLowerCase()
const isState = (letter: string) => letter in SHADES

export type MapLayer = 'shore' | 'abroad' | 'frontier' | 'water' | 'border' | `state-${number}`

function layerOf(column: number, row: number): MapLayer | null {
  const raw = grid.rows[row][column]
  const letter = raw.toLowerCase()
  const around = [
    letterAt(column - 1, row),
    letterAt(column + 1, row),
    letterAt(column, row - 1),
    letterAt(column, row + 1),
  ]
  if (letter === '.') return around.some((other) => other !== '.') ? 'shore' : null
  if (letter === '~') return 'water'
  if (letter === '-') return around.some(isState) ? 'frontier' : 'abroad'
  if (raw !== letter) return 'water'
  // The border runs along one side only, so that it stays one cell wide.
  return [around[1], around[3]].some((other) => isState(other) && other !== letter)
    ? 'border'
    : `state-${SHADES[letter]}`
}

/** The map as one SVG path for each layer, in cells; what is in no layer is the open sea. */
export function mapPaths() {
  const paths = new Map<MapLayer, string>()
  for (let row = 0; row < ROWS; row++) {
    for (let start = 0; start < COLUMNS;) {
      const layer = layerOf(start, row)
      let end = start + 1
      while (end < COLUMNS && layerOf(end, row) === layer) end++
      if (layer) {
        paths.set(
          layer,
          `${paths.get(layer) ?? ''}M${start} ${row}h${end - start}v1h${start - end}z`,
        )
      }
      start = end
    }
  }
  return paths
}

/** From the lowest layer to the one on top, so that lines run over the land they cross. */
const SOFT_ORDER = ['shore', 'abroad', 'state-', 'border', 'frontier', 'water']

/** The same layers with round outlines, for Trickfilm. */
export function softMapPaths() {
  const layers: (MapLayer | null)[] = [null]
  const data: number[] = []
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const layer = layerOf(column, row)
      if (!layers.includes(layer)) layers.push(layer)
      data.push(layers.indexOf(layer))
    }
  }
  const outlines = outlinesOf({ data, width: COLUMNS, height: ROWS })
  const heightOf = (layer: MapLayer) => SOFT_ORDER.findIndex((name) => layer.startsWith(name))
  return new Map(
    layers
      .filter((layer) => layer !== null)
      .sort((one, other) => heightOf(one) - heightOf(other))
      .map((layer) => [layer, pathAround(outlines.get(layers.indexOf(layer)) ?? [])]),
  )
}
