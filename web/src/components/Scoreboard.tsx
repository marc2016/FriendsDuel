import { useLatestShowMoment } from '@/connection/showMoments'
import type { TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

export function Scoreboard({ scores }: { scores: TeamScoreView[] }) {
  return (
    <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
      {scores.map((score) => (
        <TeamScore key={score.team} score={score} />
      ))}
    </section>
  )
}

function TeamScore({ score }: { score: TeamScoreView }) {
  const change = useLatestShowMoment(
    (moment) => moment.type === 'scoreChanged' && moment.team === score.team,
  )
  return (
    <div
      className={cn(
        'flex items-baseline justify-between rounded-lg border border-t-4 bg-card px-4 py-2',
        TEAM_COLOURS[score.team].panel,
      )}
    >
      <span
        className={cn(
          'font-display text-lg tracking-wide uppercase',
          TEAM_COLOURS[score.team].name,
        )}
      >
        {score.name}
      </span>
      <span
        key={change?.id ?? 'unchanged'}
        className={cn('font-display text-4xl tabular-nums', change && 'motion-safe:animate-pop')}
      >
        {score.points}
      </span>
    </div>
  )
}
