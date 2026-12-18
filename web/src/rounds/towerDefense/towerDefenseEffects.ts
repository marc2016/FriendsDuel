import { useKeptAcrossViews, useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { TowerDefenseEffectUnion } from '@/generated/messages'

function isTowerDefenseEffect(type: TowerDefenseEffectUnion['type'], field?: string) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'towerDefense' &&
    (moment.effect as TowerDefenseEffectUnion).type === type &&
    (field === undefined ||
      (moment.effect as Extract<TowerDefenseEffectUnion, { type: 'breakthrough' }>).field === field)
}

/** The number of the latest breakthrough on a field, to let its goal flash once. */
export function useLatestBreakthrough(field?: string) {
  const latest = useLatestShowMoment(isTowerDefenseEffect('breakthrough', field))
  return useKeptAcrossViews(latest)?.id
}

export function useLatestFinalWhistle() {
  return useLatestShowMoment(isTowerDefenseEffect('finalWhistle'))?.id
}
