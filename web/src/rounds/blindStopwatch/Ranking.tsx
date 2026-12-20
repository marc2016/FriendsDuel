import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { StopwatchRanked, StopwatchResult } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import {
  TEAM_NAMES,
  bestLine,
  deviationText,
  secondsText,
} from '@/rounds/blindStopwatch/blindStopwatchText'

/** Everyone of the heat, closest to the target first, those without a stop last. */
export function Ranking({
  result,
  large,
  popping,
}: {
  result: StopwatchResult
  large?: boolean
  /** Lets the rows spring up one after the other, as when the heat was just revealed. */
  popping?: boolean
}) {
  return (
    <section
      aria-label="Auflösung"
      className={cn('flex min-h-0 flex-col', large ? 'gap-[1cqmin]' : 'gap-2')}
    >
      <ol
        aria-label="Rangliste"
        className={cn('grid content-start', large ? 'gap-[0.8cqmin] text-round-tile' : 'gap-1')}
      >
        {result.ranking.map((ranked, place) => (
          <Row
            key={ranked.nickname}
            ranked={ranked}
            place={place}
            large={large}
            popping={popping}
          />
        ))}
      </ol>
      <p
        className={cn(
          'panel-lit text-center font-display text-gold',
          large ? 'px-[2cqmin] py-[1cqmin] text-round-answer' : 'px-3 py-1 text-lg',
        )}
      >
        {bestLine(result)}
      </p>
    </section>
  )
}

function Row({
  ranked,
  place,
  large,
  popping,
}: {
  ranked: StopwatchRanked
  place: number
  large?: boolean
  popping?: boolean
}) {
  const player = useRoomPlayer(ranked.nickname)
  return (
    <li
      data-team={ranked.team}
      style={popping ? { animationDelay: `${place * 120}ms` } : undefined}
      className={cn(
        'flex min-w-0 items-center gap-[0.6em] px-[0.6em] py-[0.2em] whitespace-nowrap',
        ranked.best ? 'panel-lit' : 'panel-quiet',
        popping && 'motion-safe:animate-pop',
      )}
    >
      {large && player && (
        <span aria-hidden="true" className="block h-[1.6em] shrink-0 [&>svg]:h-full [&>svg]:w-auto">
          <AvatarFigure avatar={player.avatar} team={player.team} name={ranked.nickname} />
        </span>
      )}
      <span className={cn('min-w-0 flex-1 truncate font-semibold', TEAM_COLOURS[ranked.team].name)}>
        {ranked.nickname}
        <span className="sr-only"> ({TEAM_NAMES[ranked.team]})</span>
      </span>
      {ranked.best && <span className="text-[0.85em] font-extrabold text-gold">Bester</span>}
      {ranked.hundredths === null || ranked.deviation === null ? (
        <span className="font-display text-muted-foreground">kein Stopp</span>
      ) : (
        <>
          <span className="font-display tabular-nums">{secondsText(ranked.hundredths)} s</span>
          <span className="w-[4em] text-right font-display text-muted-foreground tabular-nums">
            {deviationText(ranked.deviation)}
          </span>
        </>
      )}
    </li>
  )
}
