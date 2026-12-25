import type { CheckStatus, WordRoundRow } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CHECK_STATUS, sameAnswerIn } from '@/rounds/wordRound/checkStatus'
import { useLatestEffect } from '@/rounds/wordRound/wordRoundEffects'

const STATUS_COLOURS: Record<CheckStatus, string> = {
  LISTED: 'text-gold',
  UNKNOWN: 'text-foreground',
  CHALLENGED: 'text-team-red-soft',
  ACCEPTED: 'text-gold',
  REJECTED: 'text-team-red-soft',
}

type WordCellProps = { row: WordRoundRow; nickname: string; size?: string }

export function WordCell({ row, nickname, size }: WordCellProps) {
  const challenged = useLatestEffect('challenged')
  const decided = useLatestEffect('decided')
  const cell = row.cells.find((candidate) => candidate.nickname === nickname)
  if (!cell) {
    return (
      <span role="cell" className="grid place-items-center text-muted-foreground">
        –
      </span>
    )
  }
  const moment = [challenged, decided].find((latest) => latest?.effect.cell === cell.number)
  const same = sameAnswerIn(row, cell)
  return (
    <span
      key={moment?.id}
      role="cell"
      className={cn(
        'flex min-h-0 flex-wrap content-between items-baseline justify-between gap-x-[0.6cqmin] overflow-hidden px-[0.5cqmin] py-[0.3cqmin] wide-wall:pt-0 wide-wall:pb-[0.8cqmin] wide-wall:leading-none narrow-wall:leading-none',
        'bg-secondary text-secondary-foreground shadow-[inset_0_2px_0_var(--frame-quiet-top)]',
        same && 'shadow-[inset_0_0_0_2px_var(--gold)]',
        size,
        moment && 'motion-safe:animate-pop',
      )}
    >
      <span
        className={cn(
          'font-display wrap-anywhere',
          cell.status === 'REJECTED' && 'text-muted-foreground line-through',
        )}
      >
        {cell.text}
      </span>
      <span className="flex grow flex-wrap items-baseline justify-between gap-x-[0.6cqmin] wide-wall:basis-full wide-wall:text-[0.8em] narrow-wall:text-[0.8em]">
        <span className="flex items-baseline gap-x-[0.4cqmin]">
          {same && (
            <>
              <span aria-hidden className="text-gold">
                =
              </span>
              <span className="sr-only">gleiche Antwort</span>
            </>
          )}
          <span aria-hidden className={STATUS_COLOURS[cell.status]}>
            {CHECK_STATUS[cell.status].sign}
          </span>
          <span className="sr-only">{CHECK_STATUS[cell.status].name}</span>
          {cell.valid + cell.invalid > 0 && (
            <>
              <span aria-hidden>
                {cell.valid}:{cell.invalid}
              </span>
              <span className="sr-only">
                {cell.valid} gilt · {cell.invalid} gilt nicht
              </span>
            </>
          )}
        </span>
        <span className="show-number">{cell.points} P</span>
      </span>
    </span>
  )
}
