import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { EstimationDuelEffectUnion } from '@/generated/messages'

export function isEstimationDuelEffect(type: EstimationDuelEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'estimationDuel' &&
    (moment.effect as EstimationDuelEffectUnion).type === type
}

export function useLatestEffect<T extends EstimationDuelEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isEstimationDuelEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<EstimationDuelEffectUnion, { type: T }>,
      }
    : undefined
}
