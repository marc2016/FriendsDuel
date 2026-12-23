import type { CSSProperties } from 'react'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { Team } from '@/generated/messages'

const CONFETTI_PIECES = 14

/** The display of a team lights up for a moment when its points change, and confetti falls on it. */
export function ScoredGlow({ team }: { team: Team }) {
  const change = useShowMomentKeptAcrossViews(
    (moment) => moment.type === 'scoreChanged' && moment.team === team,
  )
  return change ? (
    <span key={change.id} data-testid="scored-glow" aria-hidden="true">
      <span className="scored-glow" />
      {Array.from({ length: CONFETTI_PIECES }, (_, piece) => (
        <span
          key={piece}
          className="scored-confetti"
          style={{ '--piece': piece, left: `${(piece * 37 + 4) % 97}%` } as CSSProperties}
        />
      ))}
    </span>
  ) : null
}
