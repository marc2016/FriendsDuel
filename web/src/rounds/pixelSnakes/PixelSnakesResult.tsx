import type { SnakesResult } from '@/generated/messages'
import { cn } from '@/lib/utils'
import {
  TEAM_NAMES,
  byLength,
  formatAverage,
  winnersLine,
} from '@/rounds/pixelSnakes/pixelSnakesText'

type PixelSnakesResultProps = {
  result: SnakesResult
  large?: boolean
}

/** Who won, the average per team, the points and the longest snakes after the final whistle. */
export function PixelSnakesResult({ result, large }: PixelSnakesResultProps) {
  return (
    <section
      data-stage-panel
      aria-label="Ergebnis"
      className={cn('panel-lit flex flex-col gap-2 p-4', large && 'gap-[1.5cqmin] p-[3cqmin]')}
    >
      <h2
        data-stage-text
        className={cn('font-display text-2xl text-gold', large && 'text-[5cqmin]')}
      >
        {winnersLine(result.winners)}
      </h2>
      <ul className={cn('flex flex-col gap-1', large && 'text-round-detail')}>
        {(['RED', 'BLUE'] as const).map((team) => (
          <li
            key={team}
            data-stage-text
            className={team === 'RED' ? 'text-team-red' : 'text-team-blue'}
          >
            Team {TEAM_NAMES[team]}: im Schnitt {formatAverage(result.averages[team])} lang ·{' '}
            {result.points[team] ?? 0} Punkte
          </li>
        ))}
      </ul>
      {result.longest.length > 0 && (
        <p data-stage-text className={cn(large && 'text-round-detail')}>
          Längste Schlange: {result.longest.join(', ')}
        </p>
      )}
      <ol
        aria-label="Längen"
        className={cn('flex flex-col gap-0.5 text-sm', large && 'text-round-detail')}
      >
        {byLength(result.lengths).map((each, index) => (
          <li key={each.nickname} data-stage-text>
            {index + 1}. {each.nickname} ({TEAM_NAMES[each.team]}): {each.length}
          </li>
        ))}
      </ol>
    </section>
  )
}
