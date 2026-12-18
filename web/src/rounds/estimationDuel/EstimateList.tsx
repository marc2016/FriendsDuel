import type { EstimationDuelReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { offBy, shownNumber, TEAM_NAMES } from '@/rounds/estimationDuel/numbers'

/** Every estimate, closest first, with how far it was off. */
export function EstimateList({
  reveal,
  unit,
  columns = 1,
  className,
}: {
  reveal: EstimationDuelReveal
  unit: string | null
  columns?: number
  className?: string
}) {
  return (
    <ol
      aria-label="Schätzungen"
      className={cn('grid content-start gap-[0.3em]', className)}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {reveal.estimates.map((estimate) => (
        <li
          key={estimate.nickname}
          data-team={estimate.team}
          className={cn(
            'flex min-w-0 items-baseline gap-[0.6em] rounded-[0.4em] px-[0.6em] py-[0.2em] whitespace-nowrap',
            estimate.closest ? 'panel-lit' : 'panel-quiet',
          )}
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate font-semibold',
              TEAM_COLOURS[estimate.team].name,
            )}
          >
            {estimate.nickname}
            <span className="sr-only"> ({TEAM_NAMES[estimate.team]})</span>
          </span>
          {estimate.closest && (
            <span className="text-[0.85em] font-extrabold text-gold">Am nächsten</span>
          )}
          <span className="font-display">{shownNumber(estimate.value, unit)}</span>
          <span className="text-[0.8em] text-muted-foreground">
            {offBy(estimate.distance, estimate.percent, unit)}
          </span>
        </li>
      ))}
    </ol>
  )
}
