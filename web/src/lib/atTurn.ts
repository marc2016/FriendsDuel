import type { RoomView } from '@/generated/messages'

export function whoIsAtTurn(room: RoomView) {
  const { atTurn } = room.match!.round
  const playerCount = room.teams.flatMap((team) => team.players).length
  return `Am Zug: ${atTurn.length === playerCount ? 'alle' : atTurn.join(', ')}`
}
