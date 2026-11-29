import type { RoomView } from '@/generated/messages'

export function seenBy(room: RoomView, nickname: string): RoomView {
  return {
    ...room,
    teams: room.teams.map((team) => ({
      ...team,
      players: team.players.map((player) => ({ ...player, self: player.nickname === nickname })),
    })),
  }
}
