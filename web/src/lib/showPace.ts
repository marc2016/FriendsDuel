import type { MatchView, PauseView, Team } from '@/generated/messages'

/** Whether the show only takes its time around a question and goes on by itself. */
export function isPassingMoment(pause: PauseView | null | undefined) {
  return pause ? pause.reading || (pause.standings && pause.endsAt !== null) : false
}

/**
 * What stands beside the time while the show takes its time around a question: that everyone reads
 * it, or how the teams stand once it is over. Nothing while the round runs or in a break.
 */
export function paceText(match: MatchView) {
  if (match.pause?.reading) return 'Erst lesen, dann antworten'
  return match.pause?.standings ? standingsText(match) : null
}

// The points of a running round count for the teams only once it is over, so they are added here.
function standingsText({ scores, round }: MatchView) {
  const { roundPoints } = (round?.content ?? {}) as { roundPoints?: Partial<Record<Team, number>> }
  const standings = scores.map(({ team, name, points }) => {
    const ofRound = (roundPoints?.[team] ?? 0) * (round?.multiplier ?? 1)
    return `${name} ${points + ofRound}`
  })
  return `Zwischenstand: ${standings.join(' · ')}`
}
