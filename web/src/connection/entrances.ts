import { createContext, useContext } from 'react'
import type { RoomView } from '@/generated/messages'

export type Entrances = { players: string[]; roundStarted: boolean }

export const NO_ENTRANCES: Entrances = { players: [], roundStarted: false }

export const EntrancesContext = createContext<Entrances>(NO_ENTRANCES)

function nicknamesIn(room: RoomView) {
  return room.teams.flatMap((team) => team.players.map((player) => player.nickname))
}

export function entrancesBetween(previous: RoomView | undefined, next: RoomView): Entrances {
  if (!previous) {
    return NO_ENTRANCES
  }
  const nicknamesBefore = new Set(nicknamesIn(previous))
  return {
    players: nicknamesIn(next).filter((nickname) => !nicknamesBefore.has(nickname)),
    roundStarted: next.phase === 'ROUND' && previous.phase !== 'ROUND',
  }
}

export function usePlayerEntered(nickname: string) {
  return useContext(EntrancesContext).players.includes(nickname)
}

export function useRoundStarted() {
  return useContext(EntrancesContext).roundStarted
}
