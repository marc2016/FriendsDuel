import type { MajorityGameView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/majorityGame/majorityEffects'

export function PlayersAnswering({ view }: { view: MajorityGameView }) {
  const answered = useLatestEffect('answered')
  return (
    <ul
      aria-label="Spieler"
      className="flex flex-wrap content-center justify-center gap-[2cqmin] font-display text-[4cqmin] tracking-wide uppercase wide-wall:sr-only"
    >
      {view.players.map(({ nickname, team }) => {
        const popping = answered?.effect.player === nickname
        return (
          <li
            key={popping ? `${nickname}-${answered.id}` : nickname}
            data-team={team}
            className={cn(
              'panel-quiet rounded-full px-[2.4cqmin] py-[0.6cqmin]',
              TEAM_COLOURS[team].name,
              popping && 'motion-safe:animate-pop',
            )}
          >
            {nickname}
            {view.answered.includes(nickname) && (
              <>
                <span aria-hidden className="ml-[1cqmin] text-gold">
                  ✓
                </span>
                <span className="sr-only"> hat geantwortet</span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
