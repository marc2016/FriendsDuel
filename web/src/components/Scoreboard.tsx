import { useLatestShowMoment } from '@/connection/showMoments'
import type { TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

type ScoreboardProps = {
  scores: TeamScoreView[]
  large?: boolean
}

export function Scoreboard({ scores, large = false }: ScoreboardProps) {
  return (
    <section aria-label="Punktestand" className={cn('grid grid-cols-2 gap-3', large && 'lg:gap-8')}>
      {scores.map((score) => (
        <TeamScore key={score.team} score={score} large={large} />
      ))}
    </section>
  )
}

function TeamScore({ score, large }: { score: TeamScoreView; large: boolean }) {
  const change = useLatestShowMoment(
    (moment) => moment.type === 'scoreChanged' && moment.team === score.team,
  )
  return (
    <div
      className={cn(
        'flex items-baseline justify-between rounded-lg border border-t-4 bg-card px-4 py-2',
        large && 'lg:border-t-8 lg:px-8 lg:py-4',
        TEAM_COLOURS[score.team].panel,
      )}
    >
      <span
        className={cn(
          'font-display text-lg tracking-wide uppercase',
          large && 'lg:text-5xl',
          TEAM_COLOURS[score.team].name,
        )}
      >
        {score.name}
      </span>
      <span
        key={change?.id ?? 'unchanged'}
        className={cn(
          'font-display text-4xl tabular-nums',
          large && 'lg:text-8xl',
          change && 'motion-safe:animate-pop',
        )}
      >
        {score.points}
      </span>
    </div>
  )
}
