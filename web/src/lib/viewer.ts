import type { PlayerView, RoomView } from '@/generated/messages'

export function viewerIn(room: RoomView): PlayerView {
  return room.teams.flatMap((team) => team.players).find((player) => player.self)!
}
