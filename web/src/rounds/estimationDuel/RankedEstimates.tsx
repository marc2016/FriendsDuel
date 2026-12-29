import type { CSSProperties } from 'react'
import type { EstimationDuelEstimate } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { rankOf } from '@/rounds/estimationDuel/FigureLine'
import { shownNumber } from '@/rounds/estimationDuel/numbers'

// Up to here the list fits a phone in one column.
const ONE_COLUMN_ON_PHONE = 6

/** Every estimate, closest first, with its rank and how far it was off. */
export function RankedEstimates({
  estimates,
  unit,
  self,
}: {
  estimates: EstimationDuelEstimate[]
  unit: string | null
  self?: string
}) {
  const crowded = estimates.length > ONE_COLUMN_ON_PHONE
  return (
    <ol
      aria-label="Schätzungen"
      className={cn(
        'grid gap-1.5 sideways:grid-cols-2 sideways:gap-1 md:grid-flow-col md:grid-cols-2 md:grid-rows-[repeat(var(--rows),auto)] md:gap-x-5',
        crowded &&
          'grid-flow-col grid-cols-2 grid-rows-[repeat(var(--rows),auto)] lg:grid-cols-3 lg:grid-rows-[repeat(var(--rows-of-three),auto)]',
      )}
      style={
        {
          '--rows': Math.ceil(estimates.length / 2),
          '--rows-of-three': Math.ceil(estimates.length / 3),
        } as CSSProperties
      }
    >
      {estimates.map((estimate) => (
        <li
          key={estimate.nickname}
          data-team={estimate.team}
          data-closest={estimate.closest}
          className={cn(
            'flex min-w-0 items-baseline gap-x-2 border-l-6 border-(--team) px-2 py-0.5 leading-snug md:px-3 md:py-1',
            TEAM_COLOURS[estimate.team].team,
            crowded && 'max-md:flex-wrap',
            estimate.nickname === self ? 'bg-secondary' : 'bg-muted',
            estimate.closest && 'outline-3 -outline-offset-3 outline-gold',
          )}
        >
          <span className="w-[1.6em] shrink-0 text-muted-foreground">
            {rankOf(estimate, estimates)}.
          </span>
          <span
            className={cn(
              'min-w-0 flex-1 truncate font-semibold',
              TEAM_COLOURS[estimate.team].name,
            )}
          >
            {estimate.nickname}
            {estimate.nickname === self && ' (du)'}
          </span>
          {estimate.closest && <span className="sr-only">Am nächsten</span>}
          <span className="font-bold whitespace-nowrap">{shownNumber(estimate.value, unit)}</span>
          <span
            className={cn(
              'min-w-[8em] text-right text-[0.9em] whitespace-nowrap text-muted-foreground',
              crowded && 'max-md:sr-only',
            )}
          >
            {estimate.distance === 0 ? 'Volltreffer' : `${shownNumber(estimate.distance)} daneben`}
          </span>
        </li>
      ))}
    </ol>
  )
}
