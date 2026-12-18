import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { textSizeFor } from '@/rounds/wordRound/textSize'
import { useLatestEffect } from '@/rounds/wordRound/wordRoundEffects'

export function WritingProgress({ view }: { view: WordRoundView }) {
  const filled = useLatestEffect('filled')
  const stopped = useLatestEffect('stopped')
  return (
    <>
      <ul
        aria-label="Kategorien"
        className="flex shrink-0 flex-wrap justify-center gap-[1.2cqmin] font-display text-round-answer tracking-wide uppercase"
      >
        {view.categories.map((category) => (
          <li key={category} className="panel-quiet px-[2cqmin] py-[0.6cqmin] wrap-anywhere">
            {category}
          </li>
        ))}
      </ul>
      {view.stoppedBy && (
        <p
          key={stopped?.id}
          className={cn(
            'frame sticker shrink-0 bg-gold px-[4cqmin] py-[1cqmin] text-center font-display text-[6cqmin] leading-tight wrap-anywhere text-ink uppercase shadow-glow',
            stopped && 'motion-safe:animate-pop',
          )}
        >
          Stopp! {view.stoppedBy}
        </p>
      )}
      <ul
        aria-label="Fortschritt"
        className={cn(
          'flex min-h-0 flex-wrap content-center justify-center gap-[1.2cqmin] overflow-hidden font-display tracking-wide uppercase',
          textSizeFor(view.players.length),
        )}
      >
        {view.players.map((player) => {
          const popping = filled?.effect.player === player.nickname
          return (
            <li
              key={popping ? `${player.nickname}-${filled.id}` : player.nickname}
              data-team={player.team}
              className={cn(
                'panel-quiet px-[1.6cqmin] py-[0.4cqmin] wrap-anywhere',
                TEAM_COLOURS[player.team].name,
                popping && 'motion-safe:animate-pop',
              )}
            >
              {player.nickname} {player.filled}/{view.categories.length}
            </li>
          )
        })}
      </ul>
    </>
  )
}
