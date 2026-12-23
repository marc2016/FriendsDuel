import type { WhoAmIPlayerView, WhoAmITurn } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/whoAmI/whoAmIEffects'

export function Voters({ players, turn }: { players: WhoAmIPlayerView[]; turn: WhoAmITurn }) {
  const voted = useLatestEffect('voted')
  return (
    <ul
      aria-label="Abstimmende"
      className="flex flex-wrap justify-center gap-[1.6cqmin] font-display text-round-tile tracking-wide uppercase wide-wall:sr-only"
    >
      {players
        .filter(({ nickname }) => nickname !== turn.player)
        .map(({ nickname, team }) => {
          const popping = voted?.effect.player === nickname
          return (
            <li
              key={popping ? `${nickname}-${voted.id}` : nickname}
              data-team={team}
              className={cn(
                'panel-quiet rounded-full px-[2cqmin] py-[0.4cqmin]',
                TEAM_COLOURS[team].name,
                popping && 'motion-safe:animate-pop',
              )}
            >
              {nickname}
              {turn.voted.includes(nickname) && (
                <>
                  <span aria-hidden className="ml-[1cqmin] text-gold">
                    ✓
                  </span>
                  <span className="sr-only"> hat gestimmt</span>
                </>
              )}
            </li>
          )
        })}
    </ul>
  )
}
