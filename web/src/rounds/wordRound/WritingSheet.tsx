import type { ReactNode } from 'react'
import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { SheetField } from '@/rounds/wordRound/SheetField'
import { fieldControl, type ProblemAt, type Send } from '@/rounds/wordRound/sending'

type WritingSheetProps = {
  view: WordRoundView
  writing: boolean
  send: Send
  problemAt: ProblemAt
  /** „Stopp“ on a phone; a large screen has it in the bar. */
  children?: ReactNode
}

export function WritingSheet({ view, writing, send, problemAt, children }: WritingSheetProps) {
  const wide = useWideScreen()
  return (
    <>
      <div className="grid gap-3 sideways:grid-cols-2 sideways:gap-x-3 sideways:gap-y-1 md:grid-cols-2 md:gap-x-6 md:gap-y-2 lg:grid-cols-3">
        {view.categories.map((category, index) => (
          <SheetField
            key={`${view.turnNumber}-${category}`}
            category={category}
            saved={view.ownSheet[index]}
            disabled={!writing}
            problem={problemAt(fieldControl(index))}
            onSend={(text) => send(fieldControl(index), { choice: index, text })}
          />
        ))}
      </div>
      {children}
      {/* A large screen shows it above the heads. */}
      {!wide && (
        <ul aria-label="Fortschritt" className="flex flex-wrap gap-2 md:justify-center">
          {view.players.map((player) => (
            <li
              key={player.nickname}
              data-team={player.team}
              className={cn(
                'panel-quiet rounded-full px-[0.75em] py-[0.125em] text-[0.875em] font-semibold',
                TEAM_COLOURS[player.team].name,
              )}
            >
              {player.nickname}{' '}
              <span className="text-foreground">
                {player.filled}/{view.categories.length}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
