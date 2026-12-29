import { useEffect, useRef } from 'react'
import { useServerNow } from '@/connection/useServerNow'
import type { RoomView } from '@/generated/messages'
import { greetingHasBegun } from '@/looks/host/greetingTimeline'
import { arrivalsIn } from '@/looks/redCarpet/introTimeline'
import { arrivalCues } from './arrivalCues'
import type { Recording } from './SoundBoard'

/** Whether the guests come over the red carpet right now; after it the host greets them. */
export function useGuestsArrive({ match }: RoomView, serverClockOffset: number) {
  const serverNow = useServerNow(serverClockOffset)
  const pause = match?.pause
  return pause?.intro === true && !greetingHasBegun(pause, serverNow)
}

/**
 * Plays the cameras, the cheers and the applause while the guests arrive. A screen that opens
 * meanwhile joins in with what is still to come.
 */
export function useArrivalSound(
  room: RoomView,
  serverClockOffset: number,
  playRecording: (recording: Recording, options: { volume: number; speed?: number }) => void,
) {
  // Whether the device is muted counts when a sound is due.
  const playNow = useRef(playRecording)
  useEffect(() => {
    playNow.current = playRecording
  }, [playRecording])

  const pause = room.match?.pause
  // The room arrives anew with every change; only these change what is to be heard.
  const since = pause?.intro ? pause.since : undefined
  const greetingStartsAt = pause?.greetingStartsAt ?? null
  const greetings = pause?.greetings.length ?? 0
  const arrivals = arrivalsIn(room.teams).length
  useEffect(() => {
    if (since === undefined) {
      return
    }
    const serverNow = Date.now() + serverClockOffset
    const waiting = arrivalCues({ since, arrivals, greetingStartsAt, greetings })
      .filter(({ at }) => at >= serverNow)
      .map(({ at, recording, ...options }) =>
        window.setTimeout(() => playNow.current(recording, options), at - serverNow),
      )
    return () => waiting.forEach((timeout) => window.clearTimeout(timeout))
  }, [since, arrivals, greetingStartsAt, greetings, serverClockOffset])
}
