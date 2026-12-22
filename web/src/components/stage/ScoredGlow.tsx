import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { Team } from '@/generated/messages'

/** The display of a team lights up for a moment when its points change. */
export function ScoredGlow({ team }: { team: Team }) {
  const change = useShowMomentKeptAcrossViews(
    (moment) => moment.type === 'scoreChanged' && moment.team === team,
  )
  return change ? (
    <span key={change.id} data-testid="scored-glow" aria-hidden="true" className="scored-glow" />
  ) : null
}
