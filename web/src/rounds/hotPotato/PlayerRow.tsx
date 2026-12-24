import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { HotPotatoEffectUnion, HotPotatoPlayer, HotPotatoView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { Potato, Puff } from '@/rounds/hotPotato/Potato'

type PlayerRowProps = {
  view: HotPotatoView
  size: 'large' | 'small'
  /** The latest show moment of the round, to replay the throw or the puff. */
  effect?: HotPotatoEffectUnion
  momentId?: number
}

/**
 * All players in one row, red left and blue right, with the potato hovering over the holder. The
 * potato glides to its new holder on a throw; after a pop a puff stands over the last holder.
 */
export function PlayerRow({ view, size, effect, momentId }: PlayerRowProps) {
  const players = view.players.filter((player) => !player.removed)
  const large = size === 'large'
  const holderAt = players.findIndex((player) => player.nickname === view.holder)
  const poppedAt = players.findIndex((player) => player.nickname === view.lastPop?.holder)
  const flying = effect?.type === 'thrown' || effect?.type === 'jumped'
  return (
    <div className={cn('relative', large ? 'panel px-[2cqmin] pt-[19cqh] pb-[1.5cqmin]' : 'pt-9')}>
      <ol
        aria-label="Spieler"
        className={cn('grid', large ? 'gap-[1.5cqmin]' : 'gap-1')}
        style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}
      >
        {players.map((player) => (
          <Slot
            key={player.nickname}
            player={player}
            large={large}
            holds={player.nickname === view.holder}
            shocked={view.phase === 'popped' && player.nickname === view.lastPop?.holder}
          />
        ))}
      </ol>
      {holderAt >= 0 && (
        <span
          data-testid="potato"
          className={cn(
            'absolute top-0 flex -translate-x-1/2 flex-col items-center motion-safe:transition-[left] motion-safe:duration-[600ms] motion-safe:ease-out',
            large ? 'w-[13cqmin]' : 'w-8',
          )}
          style={{ left: `${centreOf(holderAt, players.length)}%` }}
        >
          <span
            key={flying ? momentId : 'still'}
            className={cn('block w-full', flying && 'motion-safe:animate-potato-hop')}
          >
            <Potato className="w-full" />
          </span>
          {large && <span className="font-display text-round-detail text-gold">Heiß!</span>}
        </span>
      )}
      {view.phase === 'popped' && poppedAt >= 0 && (
        <span
          key={momentId}
          data-testid="puff"
          className={cn('absolute top-0 -translate-x-1/2', large ? 'w-[18cqmin]' : 'w-10')}
          style={{ left: `${centreOf(poppedAt, players.length)}%` }}
        >
          <Puff className="w-full" />
        </span>
      )}
    </div>
  )
}

/** The middle of a slot in percent of the row; the panel's padding is small enough to ignore. */
function centreOf(index: number, count: number) {
  return ((index + 0.5) / count) * 100
}

function Slot({
  player,
  large,
  holds,
  shocked,
}: {
  player: HotPotatoPlayer
  large: boolean
  holds: boolean
  shocked: boolean
}) {
  const roomPlayer = useRoomPlayer(player.nickname)
  const textColour = player.team === 'RED' ? 'text-team-red' : 'text-team-blue'
  return (
    <li
      aria-label={holds ? `${player.nickname} hat die Kartoffel` : player.nickname}
      data-holds={holds}
      className="flex min-w-0 flex-col items-center gap-1"
    >
      {roomPlayer ? (
        <span
          className={cn(
            'flex w-full justify-center',
            large ? 'h-[22cqh] [&>svg]:h-full [&>svg]:w-auto' : 'max-w-14',
          )}
        >
          <AvatarFigure
            avatar={roomPlayer.avatar}
            team={roomPlayer.team}
            name={player.nickname}
            mood={shocked ? 'shocked' : 'idle'}
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'block',
            large ? 'aspect-[3/4] h-[22cqh]' : 'size-4',
            player.team === 'RED' ? 'bg-team-red' : 'bg-team-blue',
          )}
        />
      )}
      <span
        className={cn(
          'max-w-full truncate font-semibold',
          textColour,
          large ? 'text-round-label' : 'text-xs',
        )}
      >
        {player.nickname}
      </span>
    </li>
  )
}
