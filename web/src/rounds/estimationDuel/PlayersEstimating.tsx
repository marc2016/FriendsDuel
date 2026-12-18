import type { EstimationDuelView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/estimationDuel/estimationEffects'

export function PlayersEstimating({
  view,
  className,
}: {
  view: EstimationDuelView
  className?: string
}) {
  const estimated = useLatestEffect('estimated')
  return (
    <ul aria-label="Spieler" className={cn('flex flex-wrap gap-[0.5em]', className)}>
      {view.players.map(({ nickname, team }) => {
        const popping = estimated?.effect.player === nickname
        const done = view.estimated.includes(nickname)
        return (
          <li
            key={popping ? `${nickname}-${estimated.id}` : nickname}
            data-team={team}
            className={cn(
              'rounded-[0.4em] px-[0.75em] py-[0.15em]',
              done ? 'panel-lit' : 'panel-quiet opacity-70',
              TEAM_COLOURS[team].name,
              popping && 'motion-safe:animate-pop',
            )}
          >
            {nickname}
            {done && (
              <>
                <span aria-hidden className="ml-[0.4em] text-gold">
                  ✓
                </span>
                <span className="sr-only"> hat geschätzt</span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
