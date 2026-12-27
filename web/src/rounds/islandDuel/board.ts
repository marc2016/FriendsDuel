import type { IslandRoad } from '@/generated/messages'
import { HALF_WIDTH, QUARTER } from '@/looks/islandDuel/islandArt'

// The server counts places on the island in half widths of a field to the right and in quarters of
// its height downwards; a corner is named by 10 * y + x (IslandMap.java).

const COLUMNS = 8
const ROWS = 16
/** The sea around the island. */
const MARGIN = { x: 14, y: 16 }

export const PICTURE = {
  width: COLUMNS * HALF_WIDTH + 2 * MARGIN.x,
  height: ROWS * QUARTER + 2 * MARGIN.y,
}
export const BOARD_RATIO = PICTURE.width / PICTURE.height

/** Where something lies in the picture, in drawn pixels. */
export function inPicture({ x, y }: { x: number; y: number }) {
  return { x: MARGIN.x + x * HALF_WIDTH, y: MARGIN.y + y * QUARTER }
}

export function cornerInPicture(corner: number) {
  return inPicture({ x: corner % 10, y: Math.floor(corner / 10) })
}

export function roadInPicture({ from, to }: IslandRoad) {
  const start = cornerInPicture(from)
  const end = cornerInPicture(to)
  return {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
    length: Math.hypot(end.x - start.x, end.y - start.y),
    degrees: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
  }
}

/** A place in shares of the picture, for what lies on top of it. */
export function shareOf({ x, y }: { x: number; y: number }) {
  return { left: `${(100 * x) / PICTURE.width}%`, top: `${(100 * y) / PICTURE.height}%` }
}

/** The place of a command such as `road 31 40` or `village 31`. */
export function placeOfCommand(command: string) {
  const [kind, ...numbers] = command.split(' ')
  const [from, to] = numbers.map(Number)
  return kind === 'road' ? roadInPicture({ from, to }) : cornerInPicture(from)
}
