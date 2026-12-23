import type {
  BlindStopwatchSettings,
  BlindStopwatchView,
  StopwatchResult,
  Team,
} from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

/** The clock shows the running time this long after the start, then only "??,??". */
export const VISIBLE_MILLIS = 3_000
/** A stop later than the target by more than this counts as no stop; the button goes away. */
export const MOST_MILLIS_OVER = 5_000

export function summary({ rounds, target, points }: BlindStopwatchSettings) {
  const count = rounds === 1 ? '1 Durchgang' : `${rounds} Durchgänge`
  const aim = target === 'TEN' ? 'Ziel 10 s' : 'Ziel wechselnd'
  return `${count} · ${aim} · ${points === 1 ? '1 Punkt' : `${points} Punkte`}`
}

/** Hundredths of a second as "9,94". */
export function secondsText(hundredths: number) {
  const whole = Math.floor(hundredths / 100)
  return `${whole},${String(hundredths % 100).padStart(2, '0')}`
}

/** A deviation in hundredths with its sign, as "−0,06" or "+1,05". */
export function deviationText(deviation: number) {
  return `${deviation < 0 ? '−' : '+'}${secondsText(Math.abs(deviation))}`
}

export function targetText(target: number) {
  return `Ziel ${target},00 s`
}

export function heatLine(view: BlindStopwatchView) {
  return `Durchgang ${view.roundNumber} von ${view.roundCount}`
}

export function pointsOfBothTeams(points: BlindStopwatchView['roundPoints']) {
  return `Rot ${points.RED ?? 0} · Blau ${points.BLUE ?? 0}`
}

export function ruleLine(target: number) {
  return `Die Uhr läuft 3 Sekunden sichtbar, dann blind. Drücke STOPP genau bei ${target},00 Sekunden.`
}

export const BLIND_HINT = 'Die Uhr ist jetzt blind – zähl leise mit …'

export function bestLine(result: StopwatchResult) {
  const best = result.ranking.filter((ranked) => ranked.best)
  if (best.length === 0) {
    return 'Niemand hat gestoppt – keine Punkte.'
  }
  const names = best.map((ranked) => ranked.nickname).join(' und ')
  const teams = result.winners
    .map((team) => `Team ${TEAM_NAMES[team]} +${result.points[team] ?? 0}`)
    .join(' und ')
  return `${best.length === 1 ? 'Bester' : 'Beste'}: ${names} · ${teams}`
}
