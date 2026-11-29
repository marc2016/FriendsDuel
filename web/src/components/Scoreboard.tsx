import type { TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

export function Scoreboard({ scores }: { scores: TeamScoreView[] }) {
  return (
    <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
      {scores.map((score) => (
        <div
          key={score.team}
          className={cn(
            'flex items-baseline justify-between rounded-lg border border-t-4 bg-card px-4 py-2',
            TEAM_COLOURS[score.team].panel,
          )}
        >
          <span className={cn('font-bold', TEAM_COLOURS[score.team].name)}>{score.name}</span>
          <span
            key={score.points}
            className="text-3xl font-extrabold tabular-nums motion-safe:animate-pop"
          >
            {score.points}
          </span>
        </div>
      ))}
    </section>
  )
}
