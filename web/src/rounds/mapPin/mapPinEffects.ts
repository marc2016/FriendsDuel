import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { MapPinEffectUnion } from '@/generated/messages'

const isRevealed = (moment: ShowMoment) =>
  moment.type === 'roundEffect' &&
  moment.roundType === 'mapPin' &&
  (moment.effect as MapPinEffectUnion).type === 'revealed'

/** A number that is new with every reveal the device sees live. */
export function useRevealMoment() {
  return useLatestShowMoment(isRevealed)?.id
}
