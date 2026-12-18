import type { DrawingGuessView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function resultText(view: DrawingGuessView) {
  const result = view.result
  if (!result || result.guesser === null || result.team === null) {
    return 'Niemand hat es erraten'
  }
  return `${result.guesser} hat es erraten`
}

export function pointsText(view: DrawingGuessView) {
  const result = view.result
  if (!result || result.team === null) {
    return null
  }
  return `+${result.points} für Team ${TEAM_NAMES[result.team]}`
}

export function roundPointsText(view: DrawingGuessView) {
  return `Diese Runde: Rot ${view.redPoints} · Blau ${view.bluePoints}`
}
