import { useState } from 'react'
import type { RoomView } from '@/generated/messages'
import { breakIn } from '@/looks/studioBreak/breakTimeline'

/**
 * The room for the page below the break: as it was when the evening was paused. During a pause no
 * action is allowed, which would take the fields off the page together with what is typed in them.
 */
export function useRoomBeforeBreak(room: RoomView | undefined) {
  const [before, setBefore] = useState(room)
  const pause = breakIn(room?.match)
  if (!pause && before !== room) {
    setBefore(room)
  }
  const samePage =
    before?.code === room?.code &&
    before?.phase === room?.phase &&
    before?.match?.round?.number === room?.match?.round?.number
  return pause && samePage ? before : room
}
