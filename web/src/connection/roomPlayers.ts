import { createContext, useContext } from 'react'
import type { Avatar, RoomView, Team } from '@/generated/messages'

export type RoomPlayer = { team: Team; avatar: Avatar }

/**
 * The players of the room by nickname, read only, so that a round view can show the figures of
 * the players as game pieces, such as the runners of the tap race. Empty outside a room.
 */
export const RoomPlayersContext = createContext<ReadonlyMap<string, RoomPlayer>>(new Map())

export function roomPlayersOf(room: RoomView): ReadonlyMap<string, RoomPlayer> {
  return new Map(
    room.teams.flatMap((team) =>
      team.players.map((player) => [player.nickname, { team: team.id, avatar: player.avatar }]),
    ),
  )
}

export function useRoomPlayer(nickname: string | null | undefined): RoomPlayer | undefined {
  const players = useContext(RoomPlayersContext)
  return nickname ? players.get(nickname) : undefined
}
