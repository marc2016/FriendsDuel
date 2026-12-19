import type { HotPotatoPop, HotPotatoSettings, HotPotatoView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function otherTeam(team: Team): Team {
  return team === 'RED' ? 'BLUE' : 'RED'
}

export function summary({ passes, points }: HotPotatoSettings) {
  const count = passes === 1 ? '1 Durchgang' : `${passes} Durchgänge`
  return `${count} · ${points === 1 ? '1 Punkt' : `${points} Punkte`} je Platzer`
}

export function passLine(view: HotPotatoView) {
  return `Durchgang ${view.pass} von ${view.passes}`
}

export function holderLine(holder: string) {
  return `${holder} hat sie gerade`
}

export function popLine(pop: HotPotatoPop) {
  return `Geplatzt bei ${pop.holder}! +${pop.points} für ${TEAM_NAMES[otherTeam(pop.team)]}`
}

export function coolLine(view: HotPotatoView) {
  return `Erst abkühlen: ${view.tapsNeeded}× tippen`
}

/** The rule under the row on the main screen, with the holder's progress. */
export function ruleLine(view: HotPotatoView) {
  return `${view.holder}: ${view.tapsNeeded}× tippen, dann weiterwerfen · wer sie hält, wenn sie platzt, gibt dem anderen Team ${view.points} Punkte`
}

export const JUMP_LINE = 'Zu heiß! Sie springt von selbst.'

export const FUSE_HINT = 'Die Zündschnur ist geheim: zwischen 20 und 45 Sekunden'

export function popsLine(view: HotPotatoView) {
  return `Platzer: Rot ${view.redPops} · Blau ${view.bluePops}`
}
