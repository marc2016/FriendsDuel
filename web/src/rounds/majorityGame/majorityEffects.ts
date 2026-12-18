import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { MajorityGameEffectUnion } from '@/generated/messages'

export function isMajorityGameEffect(type: MajorityGameEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'majorityGame' &&
    (moment.effect as MajorityGameEffectUnion).type === type
}

export function useLatestEffect<T extends MajorityGameEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isMajorityGameEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<MajorityGameEffectUnion, { type: T }>,
      }
    : undefined
}
