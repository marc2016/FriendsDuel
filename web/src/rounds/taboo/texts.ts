import type { TabooDoneCard, TabooOutcome, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const OUTCOME_TEXT: Record<TabooOutcome, string> = {
  GUESSED: 'erraten',
  SKIPPED: 'übersprungen',
  VIOLATION: 'Verstoß',
  TIME_UP: 'Zeit abgelaufen',
}

export function outcomeText({ outcome, by }: TabooDoneCard) {
  if (outcome === 'VIOLATION' && by !== null) {
    return `Verstoß, gemeldet von ${by}`
  }
  if (outcome === 'GUESSED' && by !== null) {
    return `erraten von ${by}`
  }
  return OUTCOME_TEXT[outcome]
}

export function pointsText(points: number) {
  if (points === 1 || points === -1) {
    return `${points} Punkt`
  }
  return `${points} Punkte`
}

export const roundPointsText = (points: Partial<Record<Team, number>>) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${points[team] ?? 0}`)
    .join(' · ')
