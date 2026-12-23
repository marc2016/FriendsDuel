/** Above this ratio of the largest to the smallest positive number the axis is logarithmic. */
export const LOGARITHMIC_FROM = 100
const MARGIN = 0.06
const CLOSE = 0.22
export const MAX_LANES = 4

export type Placed<T> = { item: T; at: number; lane: number }

export function isLogarithmic(values: number[]) {
  const positive = values.filter((value) => value > 0)
  if (positive.length === 0) {
    return false
  }
  return Math.max(...positive) / Math.min(...positive) > LOGARITHMIC_FROM
}

/**
 * Places values on an axis from 0 to 1, with a margin at both ends. Marks that would stand too
 * close to each other go to the next lane, so that their names stay readable.
 */
export function placeOnAxis<T>(items: T[], valueOf: (item: T) => number): Placed<T>[] {
  const values = items.map(valueOf)
  if (values.length === 0) {
    return []
  }
  const logarithmic = isLogarithmic(values)
  const scaled = (value: number) => (logarithmic ? Math.log10(value + 1) : value)
  const low = Math.min(...values.map(scaled))
  const high = Math.max(...values.map(scaled))
  const positionOf = (value: number) =>
    high === low ? 0.5 : MARGIN + ((scaled(value) - low) / (high - low)) * (1 - 2 * MARGIN)
  const lastInLane: number[] = []
  return items
    .map((item) => ({ item, at: positionOf(valueOf(item)) }))
    .sort((one, other) => one.at - other.at)
    .map(({ item, at }) => {
      let lane = lastInLane.findIndex((last) => at - last >= CLOSE)
      if (lane === -1) {
        lane = lastInLane.length < MAX_LANES ? lastInLane.length : lanesByFill(lastInLane)
      }
      lastInLane[lane] = at
      return { item, at, lane }
    })
}

function lanesByFill(lastInLane: number[]) {
  return lastInLane.indexOf(Math.min(...lastInLane))
}

/** The most lanes below the axis for which the broad wall of the studio has the height. */
const LANES_ON_THE_WALL = 2

/** Whether the marks stand apart on the broad wall; if not, it lists them instead. */
export function fitsOnTheWall(values: number[]) {
  return placeOnAxis(values, (value) => value).every(({ lane }) => lane < LANES_ON_THE_WALL)
}
