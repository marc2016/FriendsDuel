import type { PlayerView, RoomView, TeamView } from '@/generated/messages'

export function viewerIn(room: RoomView): PlayerView {
  return room.teams.flatMap((team) => team.players).find((player) => player.self)!
}

export function ownTeamIn(room: RoomView): TeamView {
  return room.teams.find((team) => team.players.some((player) => player.self))!
}
