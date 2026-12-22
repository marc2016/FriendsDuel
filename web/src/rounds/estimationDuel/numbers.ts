import type { Team } from '@/generated/messages'
import { groupDigits } from '@/components/numberText'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const pointsOfBothTeams = (points: Partial<Record<Team, number>>) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${points[team] ?? 0}`)
    .join(' · ')

/** A number as the duel shows it: points between thousands, but years as they are written. */
export function shownNumber(value: number, unit?: string | null) {
  return unit === 'Jahr' ? String(value) : groupDigits(String(value))
}

/** The number with its unit behind it; a year needs none. */
export function withUnit(value: number, unit: string | null) {
  const number = shownNumber(value, unit)
  return unit && unit !== 'Jahr' ? `${number} ${unit}` : number
}

/** How far an estimate was off: in percent, or as a number when the right number is 0. */
export function offBy(distance: number, percent: number | null, unit?: string | null) {
  if (distance === 0) {
    return 'Volltreffer'
  }
  return percent === null
    ? `${shownNumber(distance, unit)} daneben`
    : `${groupDigits(String(percent))} % daneben`
}
