import type { TabooDoneCard } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { outcomeText } from '@/rounds/taboo/texts'

type DoneCardsProps = {
  label: string
  cards: TabooDoneCard[]
  /** Index of a card that has just been done, to let it pop in. */
  fresh?: number
  className?: string
  itemClassName?: string
}

export function DoneCards({ label, cards, fresh, className, itemClassName }: DoneCardsProps) {
  if (cards.length === 0) {
    return null
  }
  return (
    <ol aria-label={label} className={cn('flex flex-col gap-1', className)}>
      {cards.map((card, index) => (
        <li
          key={`${index}-${card.term}`}
          data-outcome={card.outcome}
          className={cn(
            'panel-quiet flex flex-wrap items-baseline justify-between gap-x-3 rounded-lg px-3 py-1',
            card.outcome === 'GUESSED' && 'text-gold',
            card.outcome === 'VIOLATION' && 'text-destructive',
            index === fresh && 'motion-safe:animate-pop',
            itemClassName,
          )}
        >
          <span className="font-bold wrap-anywhere">{card.term}</span>
          <span className="text-[0.85em] wrap-anywhere">{outcomeText(card)}</span>
        </li>
      ))}
    </ol>
  )
}
