import type { TeamScoreView } from '@/generated/messages'

/** Which team leads, and whether the other one is still close; no lead after a tie. */
export function leadIn(scores: TeamScoreView[]) {
  const [first, second] = [...scores].sort((one, other) => other.points - one.points)
  const ahead = first.points - second.points
  return ahead === 0 ? undefined : { first, second, close: ahead * 3 <= first.points }
}

/** What the host says about the scores between two games. */
export function standingsSentence(scores: TeamScoreView[]) {
  const lead = leadIn(scores)
  if (!lead) return 'Gleichstand! Alles ist offen.'
  const { first, second, close } = lead
  return close
    ? `${first.name} liegt vorn, ${second.name} ist dicht dran!`
    : `${first.name} zieht davon!`
}

/** What the host says when the evening is over. */
export function farewellSentence(winner: string | undefined) {
  return winner ? `Glückwunsch, ${winner}!` : 'Zwei Sieger! Was für ein Abend.'
}

/** What the host says while he brings the trophy. */
export function trophySentence(winner: string) {
  return `Der Pokal für ${winner}!`
}

/** How high each platform stands, from 0 to 1: the leading team at the top, nobody below the floor. */
export function platformHeights(scores: TeamScoreView[]): Record<string, number> {
  const most = Math.max(...scores.map(({ points }) => points), 1)
  return Object.fromEntries(scores.map(({ team, points }) => [team, Math.max(points, 0) / most]))
}
