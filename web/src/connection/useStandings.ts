import { useEffect, useState } from 'react'
import type { RoomView } from '@/generated/messages'

export const STANDINGS_MILLIS = 6000

/**
 * Whether the standings are shown: for a moment after each game, before the next one is announced.
 * Only a screen that saw the game end shows them; one that joins later starts with the announcement.
 */
export function useStandings(room: RoomView | undefined) {
  const phase = room?.phase
  const [seen, setSeen] = useState(phase)
  const [shown, setShown] = useState(false)
  if (phase !== seen) {
    setSeen(phase)
    // A round break without a round before it announces the game that the room admin changed to.
    setShown(seen === 'ROUND' && phase === 'ROUND_BREAK' && room?.match?.round !== null)
  }

  useEffect(() => {
    if (!shown) return
    const ending = setTimeout(() => setShown(false), STANDINGS_MILLIS)
    return () => clearTimeout(ending)
  }, [shown])

  return shown
}
