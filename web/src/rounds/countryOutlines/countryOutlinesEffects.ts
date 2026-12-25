import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { CountryOutlinesEffectUnion } from '@/generated/messages'

function isEffect(type: CountryOutlinesEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'countryOutlines' &&
    (moment.effect as CountryOutlinesEffectUnion).type === type
}

const isRevealed = isEffect('revealed')
const isSolved = isEffect('solved')

/** A number that is new with every reveal the device sees live. */
export function useRevealMoment() {
  return useLatestShowMoment(isRevealed)?.id
}

export function useSolvedMoment() {
  return useLatestShowMoment(isSolved)?.id
}
