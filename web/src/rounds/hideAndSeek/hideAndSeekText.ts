import type { Costume, HideAndSeekSettings, HideAndSeekView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const COSTUMES: { costume: Costume; name: string; article: string }[] = [
  { costume: 'BARREL', name: 'Fass', article: 'ein Fass' },
  { costume: 'CRATES', name: 'Kisten', article: 'ein Stapel Kisten' },
  { costume: 'BUSH', name: 'Busch', article: 'ein Busch' },
  { costume: 'HAY', name: 'Heuballen', article: 'ein Heuballen' },
]

export function otherTeam(team: Team): Team {
  return team === 'RED' ? 'BLUE' : 'RED'
}

export function costumeText(costume: Costume) {
  return COSTUMES.find((each) => each.costume === costume)!.article
}

export function summary({ hideSeconds, seekSeconds, points }: HideAndSeekSettings) {
  const pointsText = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${hideSeconds} s verstecken · ${seekSeconds} s suchen · ${pointsText} je Hälfte`
}

export function foundText({ found, hidden }: HideAndSeekView) {
  return `${found} von ${hidden} gefunden`
}

/** What the camera shows in the reveal, one hiding place after the other. */
export function revealText(view: HideAndSeekView) {
  const hider = view.figures.filter(({ seeks }) => !seeks)[view.shown]
  if (!hider) {
    return ''
  }
  const place = hider.costume
    ? `${hider.nickname} war ${costumeText(hider.costume)}`
    : `${hider.nickname} hatte sich hier geduckt`
  return `${place} · ${hider.found ? 'gefunden' : 'nicht gefunden'}`
}
