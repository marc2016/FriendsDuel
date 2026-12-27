import type { CardGolfView, GolfField } from '@/generated/messages'
import type { GroundLetter } from '@/looks/cardGolfPalette'

export const COLUMNS = 9
export const ROWS = 11
export const COURSE_RATIO = COLUMNS / ROWS

export const GROUND_NAMES: Record<GroundLetter, string> = {
  F: 'Fairway',
  R: 'Rough',
  B: 'Bunker',
  G: 'Grün',
}

export const groundAt = ({ rows }: Pick<CardGolfView, 'rows'>, { column, row }: GolfField) =>
  rows[row][column] as GroundLetter

export const isSame = (one: GolfField, other: GolfField) =>
  one.column === other.column && one.row === other.row

/** Where a field lies on the course, as shares of its width and height. */
export const placeOf = ({ column, row }: GolfField) => ({
  left: `${(column / COLUMNS) * 100}%`,
  top: `${(row / ROWS) * 100}%`,
  width: `${100 / COLUMNS}%`,
  height: `${100 / ROWS}%`,
})
