import type { CSSProperties } from 'react'
import { ScoredGlow } from '@/components/stage/ScoredGlow'
import { useShownPoints } from '@/components/useShownPoints'
import type { TeamScoreView } from '@/generated/messages'
import { cn } from '@/lib/utils'

/** The score of a team on a lit sign that hangs from the ceiling of the studio. */
export function ScoreSign({ score }: { score: TeamScoreView }) {
  const { shownPoints, changeId } = useShownPoints(score.team, score.points)
  const characters = Math.max(String(shownPoints).length, String(score.points).length)
  return (
    <div
      role="group"
      aria-label={`${score.name} ${score.points}`}
      data-testid="score-sign"
      data-team={score.team}
      style={{ '--score-characters': characters } as CSSProperties}
      className="score-sign"
    >
      <span className="score-sign-name">{score.name}</span>
      <span
        key={changeId ?? 'unchanged'}
        aria-hidden="true"
        className={cn('score-sign-points', changeId !== undefined && 'motion-safe:animate-pop')}
      >
        {shownPoints}
      </span>
      <ScoredGlow team={score.team} />
    </div>
  )
}
