import type { RoomView } from '@/generated/messages'

// While nobody is at turn, a running time limit belongs to the round type moving on by itself, such
// as the pause before the next poster; without one there is nothing to say.
export function whoIsAtTurn(room: RoomView) {
  const { atTurn, everyoneAtTurn, deadline } = room.match!.round!
  if (everyoneAtTurn) {
    return 'Am Zug: alle'
  }
  if (atTurn.length > 0) {
    return `Am Zug: ${atTurn.join(', ')}`
  }
  return deadline === null ? null : 'Gleich geht es weiter'
}

export function spotlitIn(room: RoomView) {
  const { round, pause } = room.match!
  return room.phase !== 'ROUND' || !round || pause || round.everyoneAtTurn ? [] : round.atTurn
}
