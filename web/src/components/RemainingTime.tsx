import { useServerNow } from '@/connection/useServerNow'

type RemainingTimeProps = {
  deadline: number
  serverClockOffset: number
}

export function RemainingTime({ deadline, serverClockOffset }: RemainingTimeProps) {
  const serverNow = useServerNow(serverClockOffset)
  const seconds = Math.max(0, Math.ceil((deadline - serverNow) / 1000))

  return (
    <span role="timer" aria-label="Restzeit" className="font-bold tabular-nums">
      {seconds} s
    </span>
  )
}
