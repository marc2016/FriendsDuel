import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { UndercoverEffectUnion } from '@/generated/messages'

function isUndercoverEffect(type: UndercoverEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'undercover' &&
    (moment.effect as UndercoverEffectUnion).type === type
}

export function useLatestEffect<T extends UndercoverEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isUndercoverEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<UndercoverEffectUnion, { type: T }>,
      }
    : undefined
}
