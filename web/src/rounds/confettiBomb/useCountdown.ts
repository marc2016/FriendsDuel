import { useEffect, useState } from 'react'
import type { SignalAt } from '@/rounds/roundTypes'

/** The seconds left on the clock at this moment, rounded up like every clock of the game. */
export function secondsLeft(end: number, now = Date.now()) {
  return Math.max(0, Math.ceil((end - now) / 1000))
}

/**
 * The seconds left until `end`, in this device's time. It changes exactly when a second is over,
 * because the button has to come up at one digit. `null` while the clock stands still.
 */
export function useCountdown(end: SignalAt) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (end === null) return
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const time = Date.now()
      setNow(time)
      const left = end - time
      if (left > 0) timer = setTimeout(tick, left % 1000 || 1000)
    }
    tick()
    return () => clearTimeout(timer)
  }, [end])

  return end === null ? null : secondsLeft(end, now)
}
