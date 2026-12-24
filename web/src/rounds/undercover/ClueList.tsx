import type { UndercoverView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

/** On the phone: every player with their clues of each clue round. */
export function ClueList({ view }: { view: UndercoverView }) {
  return (
    <ol aria-label="Hinweise" className="two-columns-on-phones grid gap-[0.375em] md:grid-cols-3">
      {view.players.map(({ nickname, team }) => {
        const clues = view.clues.map(
          (round) => round.find((clue) => clue.nickname === nickname) ?? null,
        )
        const atClue = view.atClue === nickname
        return (
          <li
            key={nickname}
            data-team={team}
            className={cn(
              'flex flex-wrap items-baseline gap-x-[0.5em] rounded-lg px-[0.75em] py-[0.375em]',
              atClue ? 'panel-lit' : 'panel-quiet',
            )}
          >
            <span className={cn('font-extrabold', !atClue && TEAM_COLOURS[team].name)}>
              {nickname}
            </span>
            {clues.map((clue, round) =>
              clue === null ? null : (
                <span key={round} className={cn('wrap-anywhere', clue.text === null && 'italic')}>
                  {round > 0 && <span aria-hidden>· </span>}
                  {clue.text ?? 'kein Hinweis'}
                </span>
              ),
            )}
            {atClue && <span className="ml-auto text-[0.75em] font-semibold">ist dran</span>}
            {view.voted.includes(nickname) && (
              <span className="ml-auto text-[0.75em] font-semibold">hat abgestimmt</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
