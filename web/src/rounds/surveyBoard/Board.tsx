import type { CSSProperties } from 'react'
import type { SurveyBoardSlot } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

export function Board({ slots }: { slots: SurveyBoardSlot[] }) {
  const justRevealed = useLatestEffect('revealed')
  return (
    <ol
      aria-label="Brett"
      className="phone-board grid grid-cols-1 gap-[0.5em] @sm:grid-cols-2"
      style={{ '--board-rows': Math.ceil(slots.length / 2) } as CSSProperties}
    >
      {slots.map((slot) => {
        const popping = slot.position === justRevealed?.effect.position
        return (
          <li
            key={popping ? `${slot.position}-${justRevealed?.id}` : slot.position}
            className={cn(
              'flex items-center gap-[0.75em] rounded-lg px-[0.75em] py-[0.5em] font-display tracking-wide uppercase',
              slot.revealed ? 'panel' : 'panel-quiet',
              popping && 'motion-safe:animate-pop',
              slot.revealed && !slot.scored && 'opacity-60',
            )}
          >
            <span className="slot-number grid size-[2em] shrink-0 place-items-center rounded-full bg-gold text-ink">
              {slot.position}
            </span>
            {slot.revealed && (
              <>
                <span className="flex-1 wrap-anywhere">{slot.text}</span>
                <span className="slot-points show-number">{slot.points}</span>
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
      className="studio-board grid h-full grid-flow-col content-center gap-x-[2cqmin] gap-y-[1.4cqmin] wide-wall:gap-y-[1.8cqmin] [perspective:150cqmin]"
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
              'relative flex items-center gap-[1.6cqmin] overflow-hidden rounded-[1.4cqmin] pl-[1.4cqmin] font-display text-round-answer tracking-wide uppercase',
              slot.revealed ? 'panel text-foreground' : 'panel-quiet justify-center',
              flipping && 'motion-safe:animate-flip-in',
              slot.revealed && !slot.scored && 'opacity-60',
            )}
          >
            <span
              className={cn(
                'slot-number grid shrink-0 place-items-center rounded-full font-display leading-none',
                slot.revealed
                  ? 'size-[5cqmin] wide-wall:size-[7.5cqmin] bg-gold text-round-line text-primary-foreground'
                  : 'size-[7cqmin] wide-wall:size-[8.5cqmin] border-[0.3cqmin] border-gold text-round-answer text-gold',
              )}
            >
              {slot.position}
            </span>
            {slot.revealed && (
              <>
                <span className="min-w-0 flex-1 leading-none wrap-anywhere">{slot.text}</span>
                <span
                  className={cn(
                    'slot-points show-number grid h-full min-w-[9cqmin] wide-wall:min-w-[14cqmin] shrink-0 place-items-center border-l border-l-(--frame-right) bg-ink px-[1.4cqmin]',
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
