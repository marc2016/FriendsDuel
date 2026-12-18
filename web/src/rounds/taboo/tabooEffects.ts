import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { TabooEffectUnion } from '@/generated/messages'

type EffectType = TabooEffectUnion['type']

function isTabooEffect(...types: EffectType[]) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'taboo' &&
    types.includes((moment.effect as TabooEffectUnion).type)
}

export function useLatestEffect<T extends EffectType>(type: T) {
  const latest = useLatestShowMoment(isTabooEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<TabooEffectUnion, { type: T }>,
      }
    : undefined
}
