import type { RoomView } from '@/generated/messages'

export function whoIsAtTurn(room: RoomView) {
  const { atTurn, everyoneAtTurn } = room.match!.round
  return `Am Zug: ${everyoneAtTurn ? 'alle' : atTurn.join(', ')}`
}

export function spotlitIn(room: RoomView) {
  const { round, pause } = room.match!
  return room.phase !== 'ROUND' || pause || round.everyoneAtTurn ? [] : round.atTurn
}
