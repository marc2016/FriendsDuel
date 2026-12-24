import { useState } from 'react'
import type { WordRoundView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { pointsOfBothTeams } from '@/rounds/wordRound/teamPoints'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CheckTable } from '@/rounds/wordRound/CheckTable'
import { TurnResult } from '@/rounds/wordRound/TurnResult'
import { WordRoundControls } from '@/rounds/wordRound/WordRoundControls'
import { WritingSheet } from '@/rounds/wordRound/WritingSheet'
import type { Send } from '@/rounds/wordRound/sending'

export function WordRoundPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as WordRoundView
  const mayAct = allowedActions.includes('SUGGEST')
  const wide = useWideScreen()
  const [lastSent, setLastSent] = useState<string>()
  const send: Send = (control, input) => {
    setLastSent(control)
    act('SUGGEST', input)
  }
  const problemAt = (control: string) => (lastSent === control ? problem : undefined)
  if (view.turnCount === 0) {
    return <p>Der Katalog hatte nichts für diese Runde.</p>
  }
  const controls = !wide && (
    <WordRoundControls
      content={content}
      allowedActions={allowedActions}
      act={(_, input) => send('controls', input as { text: string })}
      problem={problemAt('controls')}
    />
  )
  const pointsNote = view.phase === 'showing' && (
    <p className="text-center text-sm text-muted-foreground">
      Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
    </p>
  )
  const doneNote = view.phase !== 'writing' && view.done.length > 0 && (
    <p className="text-[0.875em] text-muted-foreground">Fertig: {view.done.join(', ')}</p>
  )
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 md:gap-2">
      <div className="flex items-center gap-[0.75em]">
        <div className="text-[2.5em] md:text-[2em]">
          <p
            data-testid="word-round-letter"
            className="slot-number grid size-[1.5em] place-items-center rounded-lg bg-gold font-display leading-none text-ink"
          >
            {view.letter}
          </p>
        </div>
        {view.phase === 'showing' ? (
          <TurnResult view={view} />
        ) : (
          <p className="text-lg leading-tight font-semibold md:text-2xl">
            {view.phase === 'writing'
              ? `Alle Wörter beginnen mit ${view.letter}.`
              : 'Gelten alle Wörter?'}
          </p>
        )}
        {wide && doneNote}
        {wide && <div className="ml-auto">{pointsNote}</div>}
        {view.stoppedBy && (
          <p className="panel-lit ml-auto rounded-lg md:ml-0 px-[0.75em] py-[0.25em] text-center font-display text-[1.25em] wrap-anywhere uppercase">
            Stopp! {view.stoppedBy}
          </p>
        )}
      </div>
      {view.phase === 'writing' ? (
        <WritingSheet view={view} writing={mayAct} send={send} problemAt={problemAt}>
          {controls}
        </WritingSheet>
      ) : (
        <>
          <CheckTable
            table={view.table}
            checking={mayAct}
            ownVotes={view.ownVotes}
            send={send}
            problemAt={problemAt}
          />
          {controls}
          {!wide && doneNote}
        </>
      )}
      {!wide && pointsNote}
    </div>
  )
}
