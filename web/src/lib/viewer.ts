import type { DirectorView, PlayerView, RoomView, TeamView } from '@/generated/messages'

/** The player at this device; nobody on a television and for a room admin who does not play. */
export function viewerIn(room: RoomView): PlayerView {
  return room.teams.flatMap((team) => team.players).find((player) => player.self)!
}

/** Who runs the evening at this device without playing, if anyone. */
export function directorIn(room: RoomView): DirectorView | undefined {
  return room.directors.find((director) => director.self)
}

export function ownTeamIn(room: RoomView): TeamView {
  return room.teams.find((team) => team.players.some((player) => player.self))!
}
