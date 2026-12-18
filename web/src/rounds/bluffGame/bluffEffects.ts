import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { BluffGameEffectUnion } from '@/generated/messages'

function isBluffGameEffect(type: BluffGameEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'bluffGame' &&
    (moment.effect as BluffGameEffectUnion).type === type
}

export function useLatestEffect<T extends BluffGameEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isBluffGameEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<BluffGameEffectUnion, { type: T }>,
      }
    : undefined
}
