import type { GolfHand } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CLUBS } from '@/rounds/cardGolf/cardGolfText'

/** The five cards of the player; a played one leaves its place empty until the next hand. */
export function Hand({
  hand,
  chosen,
  onChoose,
}: {
  hand: GolfHand
  chosen: number | null
  /** Without it the cards can only be looked at. */
  onChoose?: (place: number) => void
}) {
  return (
    <ul
      key={hand.number}
      aria-label="Deine Karten"
      className="mx-auto grid w-full md:w-104 grid-cols-5 gap-1.5 pt-1.5 sideways:grid-cols-3 md:gap-2.5"
    >
      {hand.cards.map(({ number }, place) => (
        <li key={place}>
          {number === 0 ? (
            <span className="golf-card golf-card-played">
              <span className="sr-only">gespielt</span>
            </span>
          ) : (
            <button
              type="button"
              aria-pressed={chosen === place}
              disabled={!onChoose}
              onClick={() => onChoose?.(place)}
              className={cn('golf-card', chosen === place && 'golf-card-chosen')}
            >
              <span className="font-display text-2xl leading-none md:text-3xl">{number}</span>
              <span className="text-sm leading-none md:text-base">{CLUBS[number]}</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
