import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { WordRoundCell } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { CHECK_STATUS } from '@/rounds/wordRound/checkStatus'
import { cellControl, type Send } from '@/rounds/wordRound/sending'

type CheckCellProps = {
  cell: WordRoundCell
  same: boolean
  votable: boolean
  ownVote?: boolean
  problem?: string
  send: Send
}

export function CheckCell({ cell, same, votable, ownVote, problem, send }: CheckCellProps) {
  const wide = useWideScreen()
  const canChallenge = cell.status === 'UNKNOWN' && votable
  const canVote = cell.status === 'CHALLENGED' && votable && ownVote === undefined
  const voted = cell.valid + cell.invalid > 0
  const vote = (text: 'ja' | 'nein') =>
    send(cellControl(cell.number), { choice: cell.number, text })
  return (
    <li className="panel-quiet grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[0.75em] gap-y-[0.25em] rounded-lg py-[0.375em] pl-[0.75em]">
      <p className="flex flex-wrap items-baseline gap-x-[0.5em]">
        <span
          data-team={cell.team}
          className={cn('text-[0.875em] font-semibold', TEAM_COLOURS[cell.team].name)}
        >
          {cell.nickname}
        </span>{' '}
        <span className="font-display text-[1.125em] wrap-anywhere">{cell.text}</span>
      </p>
      <div className="col-start-1 flex flex-wrap items-center gap-x-[0.5em] gap-y-[0.25em] text-[0.875em]">
        {same && <span className="font-semibold text-gold">gleiche Antwort</span>}
        <span>
          {/* On a large screen the room is short, and the button or the votes beside it say as much. */}
          {wide && (canChallenge || voted || canVote) ? (
            <>
              {CHECK_STATUS[cell.status].sign}
              <span className="sr-only"> {CHECK_STATUS[cell.status].name}</span>
            </>
          ) : (
            `${CHECK_STATUS[cell.status].sign} ${CHECK_STATUS[cell.status].name}`
          )}
        </span>
        {/* There the buttons count the votes, and the own vote is the bright one. */}
        {voted && !(wide && canVote) && (
          <span>
            <span className={cn(wide && ownVote === true && 'font-semibold text-gold')}>
              {cell.valid} gilt
            </span>
            {' · '}
            <span className={cn(wide && ownVote === false && 'font-semibold text-gold')}>
              {cell.invalid} {wide ? 'nicht' : 'gilt nicht'}
            </span>
          </span>
        )}
        {ownVote !== undefined && (
          <span className={wide ? 'sr-only' : 'font-semibold'}>
            Deine Stimme: {ownVote ? 'gilt' : 'gilt nicht'}
          </span>
        )}
        {(canChallenge || canVote) && (
          <div className="flex flex-wrap gap-[0.5em]">
            {canChallenge && (
              <Button type="button" size="sm" variant="secondary" onClick={() => vote('nein')}>
                Anzweifeln
              </Button>
            )}
            {canVote && (
              <>
                <Button
                  type="button"
                  size="sm"
                  aria-label="Gilt"
                  title="Gilt"
                  onClick={() => vote('ja')}
                >
                  <span aria-hidden>👍</span> {wide ? cell.valid : 'Gilt'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  aria-label="Gilt nicht"
                  title="Gilt nicht"
                  onClick={() => vote('nein')}
                >
                  <span aria-hidden>👎</span> {wide ? cell.invalid : 'Gilt nicht'}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      <span className="slot-points show-number col-start-2 row-span-2 row-start-1 grid h-full place-items-center px-[0.75em]">
        {cell.points} P
      </span>
      {problem && (
        <div className="col-span-2 pr-[0.75em]">
          <Problem>{problem}</Problem>
        </div>
      )}
    </li>
  )
}
