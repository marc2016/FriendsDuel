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
