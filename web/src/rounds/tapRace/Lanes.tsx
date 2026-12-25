import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { TapRaceLane, TapRaceView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { laneName } from '@/rounds/tapRace/tapRaceText'

// More lanes on a phone are lower, so that the button below stays in reach.
const MOST_TALL_LANES = 6

type LanesProps = {
  view: TapRaceView
  size: 'large' | 'small'
  /** The viewer's own taps not yet confirmed by the server. */
  ownTaps?: number
  popping?: string
}

/**
 * The lanes one below the other, the runner walking from the left to the chequered banner. Large
 * on the main screen with the figures of the players, small on the phone.
 */
export function Lanes({ view, size, ownTaps, popping }: LanesProps) {
  return (
    <ol
      aria-label="Bahnen"
      className={cn(
        'flex min-h-0 flex-col',
        size === 'large' ? 'panel flex-1 gap-[0.6cqh] px-[2cqmin] py-[1.5cqmin]' : 'gap-1',
      )}
    >
      {view.lanes.map((lane) => (
        <LaneRow
          key={lane.owner}
          lane={lane}
          view={view}
          size={size}
          taps={
            view.me !== null && lane.runner === view.me && ownTaps !== undefined
              ? ownTaps
              : lane.taps
          }
          popping={popping === lane.owner}
        />
      ))}
    </ol>
  )
}

function LaneRow({
  lane,
  view,
  size,
  taps,
  popping,
}: {
  lane: TapRaceLane
  view: TapRaceView
  size: 'large' | 'small'
  taps: number
  popping: boolean
}) {
  const name = laneName(lane, view.mode)
  const shown = lane.runner ?? (view.mode === 'relay' ? null : lane.owner)
  const player = useRoomPlayer(shown)
  const share = Math.min(1, taps / view.distance)
  const textColour = lane.team === 'RED' ? 'text-team-red' : 'text-team-blue'
  const large = size === 'large'
  return (
    <li
      aria-label={`${name}: ${taps} von ${view.distance} Tipps`}
      data-finished={lane.finished}
      className={cn(
        'grid min-h-0 items-end gap-2',
        large
          ? 'flex-1 grid-cols-[minmax(0,14cqw)_minmax(0,1fr)]'
          : 'grid-cols-[4.5rem_minmax(0,1fr)]',
      )}
    >
      <span
        className={cn('truncate font-semibold', textColour, large ? 'text-round-label' : 'text-xs')}
      >
        {name}
      </span>
      <div
        className={cn(
          'relative h-full border-b-2 border-dashed border-muted-foreground/60',
          large ? 'min-h-[3cqh]' : view.lanes.length > MOST_TALL_LANES ? 'h-5' : 'h-9',
        )}
      >
        {lane.legEnds.slice(0, -1).map((end) => (
          <span
            key={end}
            aria-hidden="true"
            data-testid="leg-end"
            className="absolute top-0 bottom-0 w-0.5 bg-gold/70"
            style={{ left: `${(end / view.distance) * 100}%` }}
          />
        ))}
        <span
          aria-hidden="true"
          className={cn(
            'finish-banner absolute top-0 right-0 bottom-0',
            large ? 'w-[1.6cqw]' : 'w-1.5',
            popping && 'motion-safe:animate-pop',
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'absolute bottom-0 left-0 h-1 in-data-[look=animated]:rounded-full',
            lane.team === 'RED' ? 'bg-team-red/60' : 'bg-team-blue/60',
          )}
          style={{ width: `${share * 100}%` }}
        />
        <span
          className={cn(
            'absolute bottom-0 -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-150',
            large ? 'h-[92%]' : 'h-full',
          )}
          style={{ left: `${share * 94 + 3}%` }}
        >
          {player && shown ? (
            <span className="block h-full [&>svg]:h-full [&>svg]:w-auto">
              <AvatarFigure avatar={player.avatar} team={player.team} name={shown} />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                'block',
                large ? 'aspect-[3/4] h-full' : 'size-3',
                'in-data-[look=animated]:rounded-full',
                lane.team === 'RED' ? 'bg-team-red' : 'bg-team-blue',
              )}
            />
          )}
        </span>
      </div>
    </li>
  )
}
