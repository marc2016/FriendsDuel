import { useId } from 'react'
import { Button } from '@/components/ui/button'
import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { ProblemNote } from '@/rounds/wordRound/ProblemNote'
import { SheetField } from '@/rounds/wordRound/SheetField'
import { fieldControl, type ProblemAt, type Send } from '@/rounds/wordRound/sending'

type WritingSheetProps = {
  view: WordRoundView
  writing: boolean
  send: Send
  problemAt: ProblemAt
}

export function WritingSheet({ view, writing, send, problemAt }: WritingSheetProps) {
  const stoppProblemId = useId()
  const stoppOffered =
    writing && view.stoppedBy === null && view.ownSheet.every((word) => word !== '')
  return (
    <>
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
      <Button
        type="button"
        size="lg"
        className="font-display text-[1.25em] tracking-[0.2em] uppercase"
        disabled={!stoppOffered}
        aria-describedby={problemAt('stopp') && stoppProblemId}
        onClick={() => send('stopp', { text: 'stopp' })}
      >
        Stopp
      </Button>
      <ProblemNote id={stoppProblemId} problem={problemAt('stopp')} />
      <ul aria-label="Fortschritt" className="flex flex-wrap gap-2">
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
    </>
  )
}
