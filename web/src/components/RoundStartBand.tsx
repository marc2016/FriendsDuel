import { usePlayingShowMoment } from '@/connection/showMoments'
import { cn } from '@/lib/utils'

const SHOWN_MILLIS = 2_000
const COUNTDOWN = [3, 2, 1]
const COUNTDOWN_STEP_MILLIS = SHOWN_MILLIS / COUNTDOWN.length

export function RoundStartBand({ large = false }: { large?: boolean }) {
  const start = usePlayingShowMoment(
    (moment) => moment.type === 'roundStarted',
    SHOWN_MILLIS,
  )?.moment
  if (start?.type !== 'roundStarted') {
    return null
  }
  return (
    <div
      data-testid="round-start-band"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-4 border-y-2 border-gold bg-ink py-1 font-display text-2xl tracking-wide text-gold shadow-glow motion-safe:animate-pop',
        // On the television the band fills the head of the round and no more.
        large && 'lg:inset-y-0 lg:gap-12 lg:border-y-4 lg:py-0 lg:text-6xl lg:leading-none',
      )}
    >
      <span>
        RUNDE {start.number} von {start.count}
      </span>
      <span
        data-testid="countdown"
        className="inline-grid size-[1.4em] place-items-center rounded-full border-2 border-gold text-[0.8em] leading-none motion-reduce:hidden"
      >
        {COUNTDOWN.map((digit, step) => (
          <span
            key={digit}
            className="animate-countdown-step text-foreground [grid-area:1/1]"
            style={{
              animationDelay: `${step * COUNTDOWN_STEP_MILLIS}ms`,
              animationDuration: `${COUNTDOWN_STEP_MILLIS}ms`,
            }}
          >
            {digit}
          </span>
        ))}
      </span>
    </div>
  )
}
