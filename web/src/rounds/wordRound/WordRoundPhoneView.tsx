import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { WordRoundView } from '@/generated/messages'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CheckTable } from '@/rounds/wordRound/CheckTable'
import { TurnResult } from '@/rounds/wordRound/TurnResult'
import { WritingSheet } from '@/rounds/wordRound/WritingSheet'
import type { Send } from '@/rounds/wordRound/sending'

export function WordRoundPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as WordRoundView
  const mayAct = allowedActions.includes('SUGGEST')
  const [lastSent, setLastSent] = useState<string>()
  const send: Send = (control, input) => {
    setLastSent(control)
    act('SUGGEST', input)
  }
  const problemAt = (control: string) => (lastSent === control ? problem : undefined)
  if (view.turnCount === 0) {
    return <p>Der Katalog hatte nichts für diese Runde.</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-[0.75em]">
        <div className="text-[2.5em]">
          <p
            data-testid="word-round-letter"
            className="slot-number grid size-[1.5em] place-items-center rounded-lg bg-gold font-display leading-none text-ink"
          >
            {view.letter}
          </p>
        </div>
        <p className="font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Durchgang {view.turnNumber} von {view.turnCount}
        </p>
      </div>
      {view.stoppedBy && (
        <p className="panel-lit rounded-lg px-[0.75em] py-[0.25em] text-center font-display text-[1.25em] uppercase">
          Stopp! {view.stoppedBy}
        </p>
      )}
      {view.phase === 'showing' && <TurnResult view={view} />}
      {view.phase === 'writing' ? (
        <WritingSheet view={view} writing={mayAct} send={send} problemAt={problemAt} />
      ) : (
        <>
          <CheckTable
            table={view.table}
            checking={mayAct}
            ownVotes={view.ownVotes}
            send={send}
            problemAt={problemAt}
          />
          {mayAct && (
            <Button type="button" size="lg" onClick={() => send('fertig', { text: 'fertig' })}>
              Fertig
            </Button>
          )}
          {view.done.length > 0 && (
            <p className="text-[0.875em] text-muted-foreground">Fertig: {view.done.join(', ')}</p>
          )}
        </>
      )}
      <p className="font-semibold">Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}</p>
    </div>
  )
}
