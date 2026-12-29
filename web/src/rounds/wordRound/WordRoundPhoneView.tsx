import { useState } from 'react'
import type { WordRoundRow, WordRoundView } from '@/generated/messages'
import { PhonePages } from '@/components/PhonePages'
import { useWideScreen } from '@/lib/useWideScreen'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { pointsOfBothTeams } from '@/rounds/wordRound/teamPoints'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CheckRow, CheckTable } from '@/rounds/wordRound/CheckTable'
import { TurnResult } from '@/rounds/wordRound/TurnResult'
import { WordRoundControls } from '@/rounds/wordRound/WordRoundControls'
import { WritingSheet } from '@/rounds/wordRound/WritingSheet'
import type { Send } from '@/rounds/wordRound/sending'

// The answers of up to four players stand in one row, so that all categories fit below each other.
const MOST_PLAYERS_IN_ONE_TABLE = 4

export function WordRoundPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as WordRoundView
  const mayAct = allowedActions.includes('SUGGEST')
  const wide = useWideScreen()
  const [lastSent, setLastSent] = useState<string>()
  const send: Send = (control, input) => {
    setLastSent(control)
    act('SUGGEST', input)
  }
  // Text fields and the many small buttons of the check stay on the page in the 3D show too.
  const onPage = view.phase === 'writing' || (view.phase === 'checking' && mayAct)
  useStage3dDetail({ onPage })
  const problemAt = (control: string) => (lastSent === control ? problem : undefined)
  if (view.turnCount === 0) {
    return <p>Der Katalog hatte nichts für diese Runde.</p>
  }
  const inOneTable = wide && view.players.length <= MOST_PLAYERS_IN_ONE_TABLE
  const controls = !wide && (
    <WordRoundControls
      content={content}
      allowedActions={allowedActions}
      act={(_, input) => send('controls', input as { text: string })}
      problem={problemAt('controls')}
    />
  )
  const checks = { checking: mayAct, ownVotes: view.ownVotes, send, problemAt }
  const pointsNote = view.phase === 'showing' && (
    <p className="text-center text-sm text-muted-foreground">
      Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
    </p>
  )
  const doneNote = view.phase !== 'writing' && view.done.length > 0 && (
    <p className="text-[0.875em] text-muted-foreground">Fertig: {view.done.join(', ')}</p>
  )
  return (
    <div
      data-stage3d-seen={onPage || undefined}
      className="mx-auto flex w-full max-w-6xl flex-col gap-3 sideways:gap-1 md:gap-2"
    >
      <div className="flex items-center gap-[0.75em]">
        <div className="text-[2.5em] sideways:text-[1.25em] md:text-[2em]">
          <p
            data-testid="word-round-letter"
            className="slot-number grid size-[1.5em] place-items-center rounded-lg bg-gold font-display leading-none text-ink"
          >
            {view.letter}
          </p>
        </div>
        {view.phase === 'showing' && wide ? (
          <TurnResult view={view} />
        ) : (
          <p className="text-lg leading-tight font-semibold md:text-2xl">
            {view.phase === 'writing'
              ? `Alle Wörter beginnen mit ${view.letter}.`
              : view.phase === 'showing'
                ? 'So ging der Durchgang aus.'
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
          {inOneTable ? (
            <CheckTable table={view.table} {...checks} />
          ) : (
            <PhonePages
              key={`${view.turnNumber}-${view.phase}`}
              label="Wörter"
              pages={[
                ...(view.phase === 'showing' && !wide
                  ? [{ title: 'Zwischenstand', content: <TurnResult view={view} /> }]
                  : []),
                ...view.table.map((row) => ({
                  title: row.category,
                  waiting: mayAct && voteIsMissing(row, view) ? 'Deine Stimme fehlt' : undefined,
                  content: <CheckRow row={row} {...checks} />,
                })),
              ]}
            />
          )}
          {controls}
          {!wide && doneNote}
        </>
      )}
      {!wide && pointsNote}
    </div>
  )
}

function voteIsMissing(row: WordRoundRow, { ownVotes }: WordRoundView) {
  return row.cells.some(
    (cell) =>
      cell.status === 'CHALLENGED' &&
      !cell.own &&
      !ownVotes.some((vote) => vote.cell === cell.number),
  )
}
