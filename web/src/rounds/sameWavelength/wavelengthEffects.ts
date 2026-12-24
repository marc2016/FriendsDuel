import {
  useLatestShowMoment,
  useShowMomentsSinceView,
  type ShowMoment,
} from '@/connection/showMoments'
import type {
  SameWavelengthEffectUnion,
  SameWavelengthView,
  WavelengthPointer,
  WavelengthPointerMoved,
} from '@/generated/messages'

function isEffect(type: SameWavelengthEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'sameWavelength' &&
    (moment.effect as SameWavelengthEffectUnion).type === type
}

const isMove = isEffect('pointerMoved')
const isRevealed = isEffect('revealed')
const isHint = isEffect('hintGiven')

/** The pointers of the view with every move that arrived since. */
export function usePointers({ pointers, turnNumber, phase }: SameWavelengthView) {
  const moves = useShowMomentsSinceView(isMove)
    .map(({ moment }) =>
      moment.type === 'roundEffect' ? (moment.effect as WavelengthPointerMoved) : null,
    )
    .filter((move) => move !== null)
  return phase === 'ADJUSTING'
    ? moved(
        pointers,
        moves.filter((move) => move.turn === turnNumber),
      )
    : pointers
}

export function moved(pointers: WavelengthPointer[], moves: WavelengthPointerMoved[]) {
  // A map keeps the place of a player who moves again, and with it the colour of the pointer.
  const all = new Map(pointers.map((pointer) => [pointer.player, pointer]))
  for (const { player, position } of moves) {
    all.set(player, { player, position, locked: false })
  }
  return [...all.values()]
}

/** A number that is new with every reveal the device sees live. */
export function useRevealMoment() {
  return useLatestShowMoment(isRevealed)?.id
}

export function useHintMoment() {
  return useLatestShowMoment(isHint)?.id
}
