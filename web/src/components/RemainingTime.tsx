import { useServerNow } from '@/connection/useServerNow'

type RemainingTimeProps = {
  timeLimitStart: number
  deadline: number
  serverClockOffset: number
  pausedAt?: number
}

export function RemainingTime({
  timeLimitStart,
  deadline,
  serverClockOffset,
  pausedAt,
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
        className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"
      >
        <div className="h-full bg-foreground" style={{ width: `${percent}%` }} />
      </div>
      <span role="timer" aria-label="Restzeit" className="font-bold tabular-nums">
        {seconds} s
      </span>
    </div>
  )
}
