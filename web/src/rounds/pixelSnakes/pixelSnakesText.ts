import type { PixelSnakesSettings, PixelSnakesView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const RULE = 'Münzen machen länger · Zusammenstoß: zurück auf 3 · längere Schlangen gewinnen'

export const COUCH_HINT =
  'Auf dem Sofa schaust du auf den Fernseher; das kleine Feld ist für online'

/** The play time as "2:00 Min". */
export function minutes(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} Min`
}

export function summary({ seconds, points, bonus }: PixelSnakesSettings) {
  const pointsText = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${minutes(seconds)} · ${pointsText} · ${bonus === 0 ? 'ohne Bonus' : `Bonus ${bonus}`}`
}

export function formatAverage(average: number | undefined) {
  return average === undefined
    ? '–'
    : average.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 0 })
}

export function winnersLine(winners: Team[]) {
  if (winners.length === 2) {
    return 'Unentschieden: beide Teams gewinnen'
  }
  if (winners.length === 1) {
    return `Team ${TEAM_NAMES[winners[0]]} gewinnt`
  }
  return 'Kein Team gewinnt'
}

/** The seconds until a waiting snake appears again, rounded up. */
export function restartSeconds(view: PixelSnakesView, waitingSteps: number) {
  return Math.max(1, Math.ceil(waitingSteps / view.stepsPerSecond))
}

export function restartLine(seconds: number) {
  return seconds === 1 ? 'Neustart in 1 Sekunde' : `Neustart in ${seconds} Sekunden`
}

/** The snakes by length, longest first, then by name. */
export function byLength<T extends { nickname: string; length: number }>(snakes: T[]) {
  return [...snakes].sort((a, b) => b.length - a.length || a.nickname.localeCompare(b.nickname))
}
