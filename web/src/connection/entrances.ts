import { createContext, useContext } from 'react'
import type { RoomView, Team } from '@/generated/messages'

export type Entrances = {
  players: string[]
  roundStarted: boolean
  pointsBefore: Partial<Record<Team, number>>
}

export const NO_ENTRANCES: Entrances = { players: [], roundStarted: false, pointsBefore: {} }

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
    pointsBefore: Object.fromEntries(
      previous.match?.scores.map((score) => [score.team, score.points]) ?? [],
    ),
  }
}

export function usePlayerEntered(nickname: string) {
  return useContext(EntrancesContext).players.includes(nickname)
}

export function useRoundStarted() {
  return useContext(EntrancesContext).roundStarted
}

export function usePointsBefore(team: Team) {
  return useContext(EntrancesContext).pointsBefore[team]
}
