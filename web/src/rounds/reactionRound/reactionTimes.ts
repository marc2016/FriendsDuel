import type { ReactionRoundView, Team } from '@/generated/messages'

/** Below this a press counts as a false start, as on the server. */
export const FASTEST_PLAUSIBLE_MILLIS = 100
/** Above this a press brings no time, as on the server. */
export const SLOWEST_COUNTED_MILLIS = 3000

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function ownPressText(millis: number) {
  if (millis < FASTEST_PLAUSIBLE_MILLIS) {
    return 'Zu früh!'
  }
  return millis > SLOWEST_COUNTED_MILLIS ? 'Zu langsam' : `${millis} ms`
}

export function pointsOfBothTeams(points: Partial<Record<Team, number>>) {
  return (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${points[team] ?? 0}`)
    .join(' · ')
}

export function heatLine(view: ReactionRoundView) {
  return `Durchgang ${view.heatNumber} von ${view.heatCount}`
}
