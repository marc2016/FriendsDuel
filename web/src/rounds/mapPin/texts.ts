import type { MapPinReveal, MapPinShown, MapPinView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }
export const NO_PLACES = 'Der Katalog hatte keinen Ort für diese Runde.'

/** Players who were equally far off share a rank. */
export function rankOf({ kilometres }: MapPinShown, pins: MapPinShown[]) {
  return 1 + pins.filter((pin) => pin.kilometres < kilometres).length
}

export const captionOf = ({ placeNumber, placeCount }: MapPinView) =>
  `Ort ${placeNumber} von ${placeCount}`

export const pinsIn = ({ locked, players }: MapPinView) =>
  `${locked.length} von ${players.length} Nadeln stecken fest`

/** Who was closest and what that brings, for example "Anna ist am nächsten dran: 10 Punkte für Rot". */
export function resultTextOf({ pins, winners, points }: MapPinReveal, self?: string) {
  const closest = pins.filter((pin) => pin.closest)
  if (closest.length === 0) {
    return 'Niemand hat eine Nadel gesteckt.'
  }
  const who =
    closest.length === 1 && closest[0].nickname === self
      ? 'Du bist'
      : `${new Intl.ListFormat('de').format(closest.map(({ nickname }) => nickname))} ${closest.length === 1 ? 'ist' : 'sind'}`
  const gained = winners
    .map((team) => `${pointsText(points[team] ?? 0)} für ${TEAM_NAMES[team]}`)
    .join(', ')
  return `${who} am nächsten dran: ${gained}`
}

const pointsText = (points: number) => (points === 1 ? '1 Punkt' : `${points} Punkte`)

/** A team without the closest pin can still have earned the bonus. */
export function bonusTextOf({ winners, points }: MapPinReveal) {
  const only = (['RED', 'BLUE'] as const).filter(
    (team) => !winners.includes(team) && (points[team] ?? 0) > 0,
  )
  return only.length === 0
    ? null
    : `Volltreffer auch für ${TEAM_NAMES[only[0]]}: +${points[only[0]]}`
}
