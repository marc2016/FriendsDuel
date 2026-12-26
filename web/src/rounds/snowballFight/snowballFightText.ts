import type {
  SeenThrower,
  SnowballFightSettings,
  SnowballFightView,
  Team,
} from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function pointsText(points: number) {
  return points === 1 ? '1 Punkt' : `${points} Punkte`
}

export function summary({ seconds, points, giants }: SnowballFightSettings) {
  return `${seconds} s · ${pointsText(points)}${giants ? ' · Riesenbälle' : ''}`
}

export function hitsText(hits: number) {
  return `${hits} Treffer`
}

/** Who brought the most first; with equal points the one with more hits. */
export function ranked(throwers: SeenThrower[]) {
  return [...throwers].sort((a, b) => b.points - a.points || b.hits - a.hits)
}

export function resultText(points: Partial<Record<Team, number>>) {
  const [red, blue] = [points.RED ?? 0, points.BLUE ?? 0]
  if (red === 0 && blue === 0) {
    return 'Niemand hat getroffen!'
  }
  if (red === blue) {
    return 'Unentschieden!'
  }
  return `Team ${red > blue ? TEAM_NAMES.RED : TEAM_NAMES.BLUE} gewinnt die Schlacht!`
}

/** Says how teams of different sizes are compared; nothing if they are equally large. */
export function averageText({ throwers }: SnowballFightView) {
  const [red, blue] = (['RED', 'BLUE'] as const).map((team) => {
    const points = throwers.filter((each) => each.team === team).map((each) => each.points)
    return { players: points.length, sum: points.reduce((sum, each) => sum + each, 0) }
  })
  if (red.players === blue.players || red.players === 0 || blue.players === 0) {
    return ''
  }
  const average = ({ players, sum }: typeof red) =>
    (sum / players).toLocaleString('de-DE', { maximumFractionDigits: 1 })
  return `Schnitt je Spieler: Rot ${average(red)}, Blau ${average(blue)}`
}
