import { cn } from '@/lib/utils'
import { Cross } from '@/rounds/surveyBoard/Cross'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

const SLOTS = [1, 2, 3]

export function StrikeSlots({ strikes }: { strikes: number }) {
  const struck = useLatestEffect('struck')
  return (
    <div className="flex flex-col items-start gap-[0.8cqmin]">
      <p className="text-[2.2cqmin] font-semibold tracking-[0.2em] text-team-red-soft uppercase">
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
                'grid size-[8.5cqmin] place-items-center rounded-[1.4cqmin] border-[0.4cqmin] p-[1.6cqmin]',
                lit
                  ? 'border-ink bg-[linear-gradient(#ff6b6b,var(--team-red)_45%,#a5122a)] text-white shadow-[0_0_2.4cqmin_rgb(255_59_59/0.7),0_0.6cqmin_0_var(--ink)]'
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
