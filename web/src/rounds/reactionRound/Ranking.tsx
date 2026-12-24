import type { ReactionRoundResult } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/reactionRound/reactionTimes'

/** Everyone of the heat, fastest first, then false starts, then those without a time. */
export function Ranking({
  result,
  popping,
  from = 0,
  className,
}: {
  result: ReactionRoundResult
  /** Lets the rows spring up one after the other, as when the heat was just scored. */
  popping?: boolean
  /** Leaves out the places before this one, counted from 0. */
  from?: number
  className?: string
}) {
  if (from >= result.ranking.length) return null
  return (
    <ol
      aria-label="Rangliste"
      start={from + 1}
      className={cn('grid content-start gap-[0.3em]', className)}
    >
      {result.ranking.slice(from).map((ranked, index) => {
        const place = from + index
        return (
          <li
            key={ranked.nickname}
            data-team={ranked.team}
            style={popping ? { animationDelay: `${place * 120}ms` } : undefined}
            className={cn(
              'flex min-w-0 items-baseline gap-[0.6em] rounded-[0.4em] px-[0.6em] py-[0.2em] whitespace-nowrap',
              ranked.winner ? 'panel-lit' : 'panel-quiet',
              popping && 'motion-safe:animate-pop',
            )}
          >
            <span className="w-[1.6em] shrink-0 font-display text-muted-foreground">
              {ranked.outcome === 'TIME' ? `${place + 1}.` : '–'}
            </span>
            <span
              className={cn(
                'min-w-0 flex-1 truncate font-semibold',
                TEAM_COLOURS[ranked.team].name,
              )}
            >
              {ranked.nickname}
              <span className="sr-only"> ({TEAM_NAMES[ranked.team]})</span>
            </span>
            {ranked.winner && (
              <span className="text-[0.85em] font-extrabold text-gold">
                +{result.points[ranked.team] ?? 0}
              </span>
            )}
            <span
              className={cn('font-display', ranked.outcome !== 'TIME' && 'text-muted-foreground')}
            >
              {ranked.outcome === 'TIME'
                ? `${ranked.millis} ms`
                : ranked.outcome === 'FALSE_START'
                  ? 'zu früh'
                  : 'keine Zeit'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function winnersLine(result: ReactionRoundResult) {
  if (result.winners.length === 0) {
    return 'Keine gültige Zeit – keine Punkte.'
  }
  const fastest = result.ranking.filter((ranked) => ranked.winner).map((ranked) => ranked.nickname)
  const teams = result.winners.map((team) => `Team ${TEAM_NAMES[team]}`).join(' und ')
  return `Am schnellsten: ${fastest.join(' und ')} · Punkte für ${teams}`
}
