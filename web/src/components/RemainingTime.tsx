import type { CSSProperties } from 'react'
import { useServerNow } from '@/connection/useServerNow'

// The strip blinks while the last seconds run.
const LAST_SECONDS = 5

type RemainingTimeProps = {
  timeLimitStart: number
  deadline: number
  serverClockOffset: number
  pausedAt?: number
  /** Draws the bar as the strip of lights below the studio wall. */
  strip?: boolean
}

export function RemainingTime({
  timeLimitStart,
  deadline,
  serverClockOffset,
  pausedAt,
  strip = false,
}: RemainingTimeProps) {
  const serverNow = useServerNow(serverClockOffset)
  const remainingMillis = Math.max(0, deadline - (pausedAt ?? serverNow))
  const seconds = Math.ceil(remainingMillis / 1000)
  const percent = Math.min(100, Math.round((remainingMillis / (deadline - timeLimitStart)) * 100))

  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label="Zeitbalken"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        data-last-seconds={(strip && seconds > 0 && seconds <= LAST_SECONDS) || undefined}
        className={strip ? 'light-strip' : 'h-2 flex-1 overflow-hidden rounded-full bg-secondary'}
      >
        <div
          className={strip ? 'light-strip-lit' : 'h-full bg-foreground'}
          style={strip ? ({ '--lit': `${percent}%` } as CSSProperties) : { width: `${percent}%` }}
        />
      </div>
      <span role="timer" aria-label="Restzeit" className="font-bold tabular-nums">
        {seconds} s
      </span>
    </div>
  )
}
