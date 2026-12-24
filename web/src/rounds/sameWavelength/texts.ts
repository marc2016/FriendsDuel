import type { SameWavelengthView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const otherTeam = (team: Team): Team => (team === 'RED' ? 'BLUE' : 'RED')

export const TOO_FEW = 'Gleiche Welle braucht mindestens 2 Spieler und Skalen im Katalog.'

export function captionOf({ turnNumber, turnCount, roundPoints }: SameWavelengthView) {
  return `Durchgang ${turnNumber} von ${turnCount} · Rot ${roundPoints.RED ?? 0} · Blau ${roundPoints.BLUE ?? 0}`
}

/** What happens right now, for everybody who only watches. */
export function headlineOf({ phase, hint, giver }: SameWavelengthView) {
  if (phase === 'HINTING') {
    return `${giver} überlegt sich einen Hinweis`
  }
  if (hint === null) {
    return `Kein Hinweis von ${giver}`
  }
  return `Hinweis von ${giver}: „${hint}“`
}

export function resultTextOf({ result, hint, team }: SameWavelengthView) {
  if (!result) return null
  if (hint === null) return 'Keine Punkte'
  if (result.middle === null) return 'Niemand hat den Zeiger gestellt'
  const who = team === null ? 'beide Teams' : TEAM_NAMES[team]
  switch (result.points) {
    case 4:
      return `Volltreffer: ${who} +4`
    case 3:
      return `Knapp daneben: ${who} +3`
    case 2:
      return `Am Rand: ${who} +2`
    default:
      return `Daneben: ${who} +0`
  }
}

export function sideTextOf({ result, team }: SameWavelengthView) {
  if (!result || team === null || result.sidePoints === 0) return null
  const side = result.side === 'LEFT' ? 'links' : 'rechts'
  return `${TEAM_NAMES[otherTeam(team)]} +1 für „weiter ${side}“`
}
