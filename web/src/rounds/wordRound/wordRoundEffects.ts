import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { WordRoundEffectUnion } from '@/generated/messages'

function isWordRoundEffect(type: WordRoundEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'wordRound' &&
    (moment.effect as WordRoundEffectUnion).type === type
}

export function useLatestEffect<T extends WordRoundEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isWordRoundEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<WordRoundEffectUnion, { type: T }>,
      }
    : undefined
}
