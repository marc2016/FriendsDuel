import { useLatestShowMoment } from '@/connection/showMoments'
import type { Team, TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const DIGIT_GLOW: Record<Team, string> = {
  RED: '[text-shadow:0_0_10px_var(--team-red)]',
  BLUE: '[text-shadow:0_0_10px_var(--team-blue)]',
}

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
      data-testid="team-score"
      className={cn(
        'relative flex items-baseline justify-between rounded-lg px-4 pt-3 pb-2',
        large && 'lg:px-8 lg:pt-6 lg:pb-4',
      )}
    >
      <span
        aria-hidden="true"
        data-testid="light-board"
        className={cn(
          'light-board border border-t-4',
          large && 'lg:border-t-8',
          TEAM_COLOURS[score.team].panel,
        )}
      />
      <span
        className={cn(
          'relative font-display text-lg tracking-wide uppercase',
          large && 'lg:text-5xl',
          TEAM_COLOURS[score.team].name,
        )}
      >
        {score.name}
      </span>
      <span
        key={change?.id ?? 'unchanged'}
        className={cn(
          'relative font-display text-4xl tabular-nums',
          DIGIT_GLOW[score.team],
          large && 'lg:text-8xl',
          change && 'motion-safe:animate-pop',
        )}
      >
        {score.points}
      </span>
    </div>
  )
}
