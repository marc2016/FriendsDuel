import type { CSSProperties } from 'react'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { PixelSnakesEffectUnion, PixelSnakesView, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import type { SnakesWatch } from './arena/SnakesWatch'
import { PixelSnakesResult } from './PixelSnakesResult'
import { TEAM_NAMES, averageOf, formatAverage } from './pixelSnakesText'
import { SnakeArena } from './SnakeArena'
import { useLengths, useSnakesWatch } from './useSnakesWatch'

const SHOCKED_MILLIS = 600

function useCrashed() {
  const moment = usePlayingShowMoment(
    (each) =>
      each.type === 'roundEffect' &&
      each.roundType === 'pixelSnakes' &&
      (each.effect as PixelSnakesEffectUnion).type === 'snakeCrash',
    SHOCKED_MILLIS,
  )
  if (moment?.moment.type !== 'roundEffect') {
    return undefined
  }
  const effect = moment.moment.effect as PixelSnakesEffectUnion
  return effect.type === 'snakeCrash' ? effect.player : undefined
}

/** The TV belongs to everybody, so it shows the whole arena; the phones show the own part of it. */
export function PixelSnakesSpectatorView({ content }: SpectatorViewProps) {
  const view = content as PixelSnakesView
  const watch = useSnakesWatch(view)

  if (view.result) {
    return (
      <div className="flex h-full w-full items-center justify-center p-[2cqmin]">
        <PixelSnakesResult result={view.result} large />
      </div>
    )
  }
  return (
    <div className="snakes-on-tv">
      <div
        className="snakes-on-tv-arena relative"
        style={{ '--arena-ratio': view.width / view.height } as CSSProperties}
      >
        <SnakeArena watch={watch} className="h-full w-full" />
        {view.phase === 'countdown' && (
          <p
            aria-live="assertive"
            className="absolute inset-0 flex items-center justify-center font-display text-[10cqmin] text-gold"
          >
            <span data-stage-panel data-stage-text className="panel px-[3cqmin]">
              Gleich geht's los
            </span>
          </p>
        )}
      </div>
      <Lengths watch={watch} />
    </div>
  )
}

function Lengths({ watch }: { watch: SnakesWatch }) {
  const crashed = useCrashed()
  const snakes = useLengths(watch)
  return (
    <aside className="snakes-on-tv-lengths">
      <ul aria-label="Durchschnitt je Team">
        {(['RED', 'BLUE'] as const).map((team) => (
          <li
            key={team}
            data-stage-panel
            data-stage-text
            className={cn('panel px-[1cqmin] font-display text-round-line', of(team))}
          >
            {TEAM_NAMES[team]}: Ø {formatAverage(averageOf(snakes, team))}
          </li>
        ))}
      </ul>
      <ol aria-label="Schlangen nach Länge">
        {snakes.map((snake) => (
          <SnakeRow key={snake.nickname} {...snake} crashed={snake.nickname === crashed} />
        ))}
      </ol>
    </aside>
  )
}

function of(team: Team) {
  return team === 'RED' ? 'text-team-red' : 'text-team-blue'
}

type SnakeRowProps = ReturnType<SnakesWatch['lengths']>[number] & { crashed: boolean }

function SnakeRow({ nickname, team, colour, length, waiting, crashed }: SnakeRowProps) {
  const player = useRoomPlayer(nickname)
  return (
    <li
      data-stage-panel
      className="panel flex min-w-0 items-center gap-[1cqmin] px-[1cqmin] text-round-detail"
    >
      <span
        data-stage-figure={player && nickname}
        className="snakes-on-tv-figure block h-[4.5cqmin] shrink-0 [&>svg]:h-full [&>svg]:w-auto"
      >
        {player && (
          <AvatarFigure
            avatar={player.avatar}
            team={player.team}
            name={nickname}
            mood={crashed ? 'shocked' : 'idle'}
          />
        )}
      </span>
      <span
        aria-hidden="true"
        data-stage-panel
        className="block size-[2cqmin] shrink-0 in-data-[look=animated]:rounded-full"
        style={{ backgroundColor: snakeColour(colour) }}
      />
      <span data-stage-text className={cn('min-w-0 flex-1 truncate', of(team))}>
        {nickname}
      </span>
      <span data-stage-text className="font-display">
        {waiting ? 'Neustart' : length}
      </span>
    </li>
  )
}
