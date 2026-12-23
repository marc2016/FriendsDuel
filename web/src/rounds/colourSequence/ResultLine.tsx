import type { Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { winnersLine } from '@/rounds/colourSequence/colourSequenceText'

export function ResultLine({ winners, large }: { winners: Team[]; large?: boolean }) {
  return (
    <section
      aria-label="Ergebnis"
      className={cn(
        'panel-lit p-4 text-center font-display text-gold',
        large ? 'p-[2cqmin] text-round-answer' : 'text-3xl',
      )}
    >
      {winnersLine(winners)}
    </section>
  )
}
