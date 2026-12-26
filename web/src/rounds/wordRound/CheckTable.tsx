import { cn } from '@/lib/utils'
import type { WordRoundRow, WordRoundVote } from '@/generated/messages'
import { CheckCell } from '@/rounds/wordRound/CheckCell'
import { sameAnswerIn } from '@/rounds/wordRound/checkStatus'
import { cellControl, type ProblemAt, type Send } from '@/rounds/wordRound/sending'

type CheckTableProps = {
  table: WordRoundRow[]
  checking: boolean
  ownVotes: WordRoundVote[]
  send: Send
  problemAt: ProblemAt
}

export function CheckTable({ table, ...row }: CheckTableProps) {
  return (
    <div className="flex flex-col gap-3 md:gap-1">
      {table.map((category) => (
        <CheckRow key={category.category} row={category} {...row} titled />
      ))}
    </div>
  )
}

type CheckRowProps = Omit<CheckTableProps, 'table'> & {
  row: WordRoundRow
  /** Without its name where a page has it as its title; its answers then have the whole width. */
  titled?: boolean
}

export function CheckRow({ row, titled, checking, ownVotes, send, problemAt }: CheckRowProps) {
  return (
    <section
      className={cn(
        'flex flex-col gap-[0.5em]',
        titled && 'md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:gap-x-3 md:gap-y-0',
      )}
    >
      {titled && (
        <h3 className="font-display tracking-[0.15em] text-gold uppercase md:self-end md:leading-tight md:tracking-normal">
          {row.category}
        </h3>
      )}
      <ul
        aria-label={row.category}
        className={cn(
          'flex flex-col gap-[0.375em] md:grid md:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]',
          titled && 'md:col-start-2 md:row-span-2 md:row-start-1',
        )}
      >
        {row.cells.map((cell) => (
          <CheckCell
            key={cell.number}
            cell={cell}
            same={sameAnswerIn(row, cell)}
            votable={checking && !cell.own}
            ownVote={ownVotes.find((vote) => vote.cell === cell.number)?.valid}
            problem={problemAt(cellControl(cell.number))}
            send={send}
          />
        ))}
      </ul>
      {row.likely.length > 0 && (
        <p className="text-[0.875em] text-muted-foreground md:line-clamp-2 md:self-start md:text-xs">
          Auch möglich: {row.likely.join(', ')}
        </p>
      )}
    </section>
  )
}
