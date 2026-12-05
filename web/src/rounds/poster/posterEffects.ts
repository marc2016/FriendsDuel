import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { PosterRoundEffectUnion } from '@/generated/messages'

type PosterEffectType = PosterRoundEffectUnion['type']

export function isPosterEffect(...types: PosterEffectType[]) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'posterRound' &&
    types.includes((moment.effect as PosterRoundEffectUnion).type)
}

export function usePosterShowMoment(...types: PosterEffectType[]) {
  return useLatestShowMoment(isPosterEffect(...types))
}
