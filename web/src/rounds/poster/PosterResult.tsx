import type { PosterSolution } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/poster/names'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'
import { GoldCounter } from '@/rounds/show/GoldCounter'

// Who was right and what the team won, or that nobody recognised the poster.
export function PosterResult({ solution }: { solution: PosterSolution }) {
  const solved = usePosterShowMoment('solved')
  if (!solution.solvedBy || !solution.team) {
    return (
      <p className="rounded-[2cqmin] border-[0.3cqmin] border-white/15 bg-ink/60 px-[3cqmin] py-[1.6cqmin] text-center text-[3.6cqmin] font-semibold text-muted-foreground italic">
        Niemand hat das Plakat erkannt.
      </p>
    )
  }
  return (
    <div className="flex flex-col items-center gap-[1.6cqmin]">
      <GoldCounter
        label={`Für ${TEAM_NAMES[solution.team]}`}
        value={solution.points}
        bumpKey={solved?.id}
        large
        className="min-w-[34cqmin]"
      />
      <p
        data-team={solution.team}
        className={cn(
          'text-center text-[3cqmin] font-semibold',
          solution.team === 'RED' ? 'text-team-red-soft' : 'text-team-blue-soft',
        )}
      >
        {solution.solvedBy} lag richtig: {solution.points} Punkte für {TEAM_NAMES[solution.team]}
      </p>
    </div>
  )
}
