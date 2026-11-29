import { useEffect, useState } from 'react'

const TICK_MILLIS = 250

export function useServerNow(serverClockOffset: number) {
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)

  useEffect(() => {
    const ticking = setInterval(() => setServerNow(Date.now() + serverClockOffset), TICK_MILLIS)
    return () => clearInterval(ticking)
  }, [serverClockOffset])

  return serverNow
}
