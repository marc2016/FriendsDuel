import type { RoomView } from '@/generated/messages'

export function whoIsAtTurn(room: RoomView) {
  const { atTurn, everyoneAtTurn } = room.match!.round
  return `Am Zug: ${everyoneAtTurn ? 'alle' : atTurn.join(', ')}`
}
