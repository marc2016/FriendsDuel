import type { SurveyBoardSlot } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

export function Board({ slots }: { slots: SurveyBoardSlot[] }) {
  const justRevealed = useLatestEffect('revealed')
  return (
    <ol aria-label="Brett" className="grid grid-cols-1 gap-[0.5em] @sm:grid-cols-2">
      {slots.map((slot) => {
        const popping = slot.position === justRevealed?.effect.position
        return (
          <li
            key={popping ? `${slot.position}-${justRevealed?.id}` : slot.position}
            className={cn(
              'flex items-center gap-[0.75em] rounded-lg border border-gold/60 bg-ink px-[0.75em] py-[0.5em] font-display tracking-wide uppercase',
              popping && 'motion-safe:animate-pop',
              slot.revealed && !slot.scored && 'opacity-60',
            )}
          >
            <span className="grid size-[2em] shrink-0 place-items-center rounded-full bg-gold text-ink">
              {slot.position}
            </span>
            {slot.revealed && (
              <>
                <span className="flex-1 wrap-anywhere">{slot.text}</span>
                <span className="text-gold tabular-nums">{slot.points}</span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// The TV fills the columns from top to bottom, like the boards of the shows.
export function StudioBoard({ slots }: { slots: SurveyBoardSlot[] }) {
  const justRevealed = useLatestEffect('revealed')
  const rows = Math.ceil(slots.length / 2)
  return (
    <ol
      aria-label="Brett"
      className="grid h-full grid-flow-col content-center gap-x-[2cqmin] gap-y-[1.4cqmin] [perspective:150cqmin]"
      style={{
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gridTemplateRows: `repeat(${rows}, minmax(0, 11.5cqmin))`,
      }}
    >
      {slots.map((slot) => {
        const flipping = slot.position === justRevealed?.effect.position
        return (
          <li
            key={flipping ? `${slot.position}-${justRevealed?.id}` : slot.position}
            className={cn(
              'relative flex items-center gap-[1.6cqmin] overflow-hidden rounded-[1.4cqmin] border-[0.4cqmin] border-ink pl-[1.4cqmin] font-display text-[4.4cqmin] tracking-wide uppercase shadow-[inset_0_0.3cqmin_0_rgb(255_255_255/0.25),0_0.6cqmin_0_var(--ink)]',
              slot.revealed
                ? 'bg-[linear-gradient(#3157e0,#1c2f8a_55%,#121f66)] text-white'
                : 'justify-center bg-[linear-gradient(#22359a,#131f63)]',
              flipping && 'motion-safe:animate-flip-in',
              slot.revealed && !slot.scored && 'opacity-60',
            )}
          >
            <span
              className={cn(
                'grid shrink-0 place-items-center rounded-full font-display leading-none',
                slot.revealed
                  ? 'size-[5cqmin] bg-gold/90 text-[3cqmin] text-ink'
                  : 'size-[7cqmin] border-[0.4cqmin] border-gold bg-ink text-[4.4cqmin] text-gold shadow-glow',
              )}
            >
              {slot.position}
            </span>
            {slot.revealed && (
              <>
                <span className="min-w-0 flex-1 truncate leading-none">{slot.text}</span>
                <span
                  className={cn(
                    'grid h-full min-w-[9cqmin] shrink-0 place-items-center border-l-[0.4cqmin] border-ink bg-ink px-[1.4cqmin] text-gold tabular-nums',
                    flipping && 'motion-safe:animate-points-in',
                  )}
                >
                  {slot.points}
                </span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}
