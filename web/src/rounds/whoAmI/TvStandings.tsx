import type { WhoAmIPlayerView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { standing } from '@/rounds/whoAmI/Standings'
import { useLatestEffect } from '@/rounds/whoAmI/whoAmIEffects'

export function TvStandings({ players }: { players: WhoAmIPlayerView[] }) {
  const guessed = useLatestEffect('guessed')
  return (
    <ul
      aria-label="Stand"
      className="flex min-h-0 flex-col gap-[1cqmin] overflow-hidden wide-wall:justify-center"
    >
      {players.map((player) => {
        const justGuessed = guessed?.effect.player === player.nickname
        return (
          <li
            key={player.nickname}
            data-team={player.team}
            className="panel-quiet flex flex-col rounded-[1.4cqmin] px-[1.6cqmin] py-[0.8cqmin] wide-wall:grid wide-wall:grid-cols-[minmax(0,1fr)_auto] wide-wall:items-baseline wide-wall:gap-x-[2cqmin] wide-wall:py-[0.4cqmin]"
          >
            <span
              className={cn(
                'font-display text-round-line tracking-wide wrap-anywhere uppercase',
                TEAM_COLOURS[player.team].name,
              )}
            >
              {player.nickname}
            </span>
            {player.term !== null && (
              <span
                key={justGuessed ? guessed.id : 'still'}
                className={cn(
                  'text-round-line font-extrabold wrap-anywhere text-gold',
                  justGuessed && 'motion-safe:animate-pop',
                )}
              >
                {player.term}
              </span>
            )}
            <span className="text-round-caption text-muted-foreground">{standing(player)}</span>
          </li>
        )
      })}
    </ul>
  )
}
