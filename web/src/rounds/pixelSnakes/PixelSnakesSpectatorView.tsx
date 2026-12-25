import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { PixelSnakesEffectUnion, PixelSnakesView, SnakeView } from '@/generated/messages'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import { cn } from '@/lib/utils'
import { PixelSnakesResult } from '@/rounds/pixelSnakes/PixelSnakesResult'
import { SnakeField } from '@/rounds/pixelSnakes/SnakeField'
import { RULE, TEAM_NAMES, byLength, formatAverage } from '@/rounds/pixelSnakes/pixelSnakesText'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

/** How long a crashed snake flashes. */
export const FLASH_MILLIS = 600

export function useCrashed() {
  const moment = usePlayingShowMoment(
    (each) =>
      each.type === 'roundEffect' &&
      each.roundType === 'pixelSnakes' &&
      (each.effect as PixelSnakesEffectUnion).type === 'snakeCrash',
    FLASH_MILLIS,
  )
  if (moment?.moment.type !== 'roundEffect') {
    return undefined
  }
  const effect = moment.moment.effect as PixelSnakesEffectUnion
  return effect.type === 'snakeCrash' ? effect.player : undefined
}

export function PixelSnakesSpectatorView({ content }: SpectatorViewProps) {
  const view = content as PixelSnakesView
  const crashed = useCrashed()

  return (
    <div className="relative flex h-full w-full gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <div className="relative flex min-w-0 flex-[3] items-start justify-center">
        <SnakeField view={view} crashed={crashed} className="max-h-full" />
        {view.phase === 'countdown' && (
          <p
            aria-live="assertive"
            className="absolute inset-0 flex items-center justify-center font-display text-[10cqmin] text-gold"
          >
            <span className="panel px-[3cqmin]">Gleich geht's los</span>
          </p>
        )}
        {view.result && (
          <div className="absolute inset-0 flex items-center justify-center p-[4cqmin]">
            <PixelSnakesResult result={view.result} large />
          </div>
        )}
      </div>
      <aside className="flex min-w-0 flex-1 flex-col gap-[1.5cqmin]">
        <ul aria-label="Durchschnitt je Team" className="flex flex-col gap-[0.5cqmin]">
          {(['RED', 'BLUE'] as const).map((team) => (
            <li
              key={team}
              className={cn(
                'panel px-[1.5cqmin] py-[0.5cqmin] font-display text-round-line',
                team === 'RED' ? 'text-team-red' : 'text-team-blue',
              )}
            >
              {TEAM_NAMES[team]}: Ø {formatAverage(view.averages[team])}
            </li>
          ))}
        </ul>
        <ol aria-label="Schlangen nach Länge" className="flex min-h-0 flex-col gap-[0.6cqmin]">
          {byLength(view.snakes).map((snake) => (
            <SnakeRow key={snake.nickname} snake={snake} crashed={snake.nickname === crashed} />
          ))}
        </ol>
        <p className="text-round-detail text-muted-foreground">{RULE}</p>
      </aside>
    </div>
  )
}

function SnakeRow({ snake, crashed }: { snake: SnakeView; crashed: boolean }) {
  const player = useRoomPlayer(snake.nickname)
  return (
    <li className="panel flex items-center gap-[1cqmin] px-[1cqmin] text-round-detail">
      <span className="block h-[4.5cqmin] shrink-0 [&>svg]:h-full [&>svg]:w-auto">
        {player && (
          <AvatarFigure
            avatar={player.avatar}
            team={player.team}
            name={snake.nickname}
            mood={crashed ? 'shocked' : 'idle'}
          />
        )}
      </span>
      <span
        aria-hidden="true"
        className="block size-[2cqmin] shrink-0 in-data-[look=animated]:rounded-full"
        style={{ backgroundColor: snakeColour(snake.colour) }}
      />
      <span
        className={cn(
          'min-w-0 flex-1 truncate',
          snake.team === 'RED' ? 'text-team-red' : 'text-team-blue',
        )}
      >
        {snake.nickname}
      </span>
      <span className="font-display">{snake.waiting > 0 ? 'Neustart' : snake.length}</span>
    </li>
  )
}
