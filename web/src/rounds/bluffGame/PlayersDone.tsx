import type { BluffGameView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/bluffGame/bluffEffects'

/** Every player of the round, ticked once they have bluffed or voted. */
export function PlayersDone({ view, className }: { view: BluffGameView; className?: string }) {
  const voting = view.phase === 'voting'
  const done = voting ? view.voted : view.bluffed
  const bluffed = useLatestEffect('bluffed')
  const voted = useLatestEffect('voted')
  const latest = voting ? voted : bluffed
  return (
    <ul aria-label="Spieler" className={cn('flex flex-wrap gap-[0.5em]', className)}>
      {view.players.map(({ nickname, team }) => {
        const isDone = done.includes(nickname)
        const popping = latest?.effect.player === nickname
        return (
          <li
            key={popping ? `${nickname}-${latest.id}` : nickname}
            data-team={team}
            className={cn(
              'rounded-[0.4em] px-[0.75em] py-[0.15em]',
              isDone ? 'panel-lit' : 'panel-quiet',
              TEAM_COLOURS[team].name,
              popping && 'motion-safe:animate-pop',
            )}
          >
            {nickname}
            {isDone && (
              <>
                <span aria-hidden className="ml-[0.4em] text-gold">
                  ✓
                </span>
                <span className="sr-only">{voting ? ' hat abgestimmt' : ' hat geblufft'}</span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
