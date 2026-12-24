import type { PictureWhispersView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

/** Every player of the round, ticked once they are done. */
export function PlayersDone({ view }: { view: PictureWhispersView }) {
  return (
    <ul
      aria-label="Spieler"
      className="flex min-h-0 flex-1 flex-wrap content-center justify-center gap-[2cqmin] font-display text-[5cqmin] tracking-wide"
    >
      {view.players.map(({ nickname, team }) => {
        const done = view.done.includes(nickname)
        return (
          <li
            key={nickname}
            data-team={team}
            className={cn(
              'px-[3cqmin] py-[1cqmin] wrap-anywhere',
              done ? 'panel-lit' : 'panel-quiet',
              TEAM_COLOURS[team].name,
            )}
          >
            {nickname}
            {done && (
              <>
                <span aria-hidden className="text-gold">
                  {' '}
                  ✓
                </span>
                <span className="sr-only"> ist fertig</span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
