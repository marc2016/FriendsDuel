import type { SeenHunter, SockHuntSettings, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function pointsText(points: number) {
  return points === 1 ? '1 Punkt' : `${points} Punkte`
}

export function summary({ seconds, points }: SockHuntSettings) {
  return `${seconds} s · ${pointsText(points)}`
}

/** What a hunter caught, such as "12 Socken, 3 Paare". */
export function catchText({ socks, pairs }: SeenHunter) {
  const caught = socks === 1 ? '1 Socke' : `${socks} Socken`
  return pairs === 0 ? caught : `${caught}, ${pairs === 1 ? '1 Paar' : `${pairs} Paare`}`
}

/** The best hunters first; with equal points the one with more socks. */
export function ranked(hunters: SeenHunter[]) {
  return [...hunters].sort((a, b) => b.points - a.points || b.socks - a.socks)
}

export function resultText(points: Partial<Record<Team, number>>) {
  const [red, blue] = [points.RED ?? 0, points.BLUE ?? 0]
  if (red === blue) {
    return 'Unentschieden!'
  }
  return `Team ${red > blue ? TEAM_NAMES.RED : TEAM_NAMES.BLUE} hat die bessere Wäsche!`
}
