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
        large && 'lg:gap-10 lg:border-y-4 lg:py-3 lg:text-7xl',
      )}
    >
      <span>
        RUNDE {start.number} von {start.count}
      </span>
      <span data-testid="countdown" className="inline-grid motion-reduce:hidden">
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
