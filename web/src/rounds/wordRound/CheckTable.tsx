import type { WordRoundRow, WordRoundVote } from '@/generated/messages'
import { CheckCell } from '@/rounds/wordRound/CheckCell'
import { cellControl, type ProblemAt, type Send } from '@/rounds/wordRound/sending'

type CheckTableProps = {
  table: WordRoundRow[]
  checking: boolean
  ownVotes: WordRoundVote[]
  send: Send
  problemAt: ProblemAt
}

export function CheckTable({ table, checking, ownVotes, send, problemAt }: CheckTableProps) {
  return (
    <div className="flex flex-col gap-3">
      {table.map((row) => (
        <section key={row.category} className="flex flex-col gap-[0.5em]">
          <h3 className="font-display tracking-[0.15em] text-gold uppercase">{row.category}</h3>
          <ul aria-label={row.category} className="flex flex-col gap-[0.375em]">
            {row.cells.map((cell) => (
              <CheckCell
                key={cell.number}
                cell={cell}
                same={row.cells.some(
                  (other) => other.number !== cell.number && other.group === cell.group,
                )}
                votable={checking && !cell.own}
                ownVote={ownVotes.find((vote) => vote.cell === cell.number)?.valid}
                problem={problemAt(cellControl(cell.number))}
                send={send}
              />
            ))}
          </ul>
          {row.likely.length > 0 && (
            <p className="text-[0.875em] text-muted-foreground">
              Auch möglich: {row.likely.join(', ')}
            </p>
          )}
        </section>
      ))}
    </div>
  )
}
