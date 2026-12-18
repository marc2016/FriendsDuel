import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { WhoAmIEffectUnion } from '@/generated/messages'

type EffectType = WhoAmIEffectUnion['type']

function isWhoAmIEffect(...types: EffectType[]) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'whoAmI' &&
    types.includes((moment.effect as WhoAmIEffectUnion).type)
}

export function useLatestEffect<T extends EffectType>(type: T) {
  const latest = useLatestShowMoment(isWhoAmIEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<WhoAmIEffectUnion, { type: T }>,
      }
    : undefined
}

export function useLatestEffectOf(...types: EffectType[]) {
  return useLatestShowMoment(isWhoAmIEffect(...types))
}
