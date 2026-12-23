import { cn } from '@/lib/utils'
import { Cross } from '@/rounds/show/Cross'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

const SLOTS = [1, 2, 3]

export function StrikeSlots({ strikes }: { strikes: number }) {
  const struck = useLatestEffect('struck')
  return (
    <div className="flex flex-col items-start gap-[0.8cqmin] wide-wall:flex-row wide-wall:items-center wide-wall:gap-[2cqmin]">
      <p className="text-round-caption font-semibold tracking-[0.2em] text-team-red-soft uppercase">
        <span className="sr-only">Strikes: {strikes}</span>
        <span aria-hidden>Strikes</span>
      </p>
      <div aria-hidden className="flex gap-[1.2cqmin]">
        {SLOTS.map((slot) => {
          const lit = slot <= strikes
          const popping = struck !== undefined && slot === struck.effect.count
          return (
            <span
              key={popping ? `${slot}-${struck.id}` : slot}
              data-testid="strike-slot"
              data-lit={lit}
              className={cn(
                'grid size-[8.5cqmin] wide-wall:size-[9cqmin] place-items-center rounded-[1.4cqmin] border-[0.4cqmin] p-[1.6cqmin]',
                lit
                  ? 'border-team-red-soft bg-team-red text-foreground shadow-[0_0_2.4cqmin_var(--team-red)]'
                  : 'border-team-red/35 bg-ink/70 text-team-red/15',
                popping && 'motion-safe:animate-pop',
              )}
            >
              <Cross />
            </span>
          )
        })}
      </div>
    </div>
  )
}
