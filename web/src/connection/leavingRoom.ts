import { createContext, useContext } from 'react'

export type LeavingRoom = {
  leave: () => void
  /** Whether an evening runs, so that leaving gives up more than a place in the lobby. */
  duringEvening: boolean
  /** False for a room admin who only runs the room and has no seat in the game. */
  plays: boolean
}

/** Leaves the room; null where nobody sits in one, as for spectators. */
export const LeavingRoomContext = createContext<LeavingRoom | null>(null)

export function useLeavingRoom() {
  return useContext(LeavingRoomContext)
}
