import { useLatestShowMoment } from '@/connection/showMoments'
import type {
  BrickDropped,
  BrickExpired,
  StackingTowerEffectUnion,
  Team,
} from '@/generated/messages'

export type TowerMoment = { id: number; effect: BrickDropped | BrickExpired }

/** The latest drop or expiry of a team, to animate on its tower. */
export function useTowerMoment(team: Team): TowerMoment | undefined {
  const latest = useLatestShowMoment((each) => {
    if (each.type !== 'roundEffect' || each.roundType !== 'stackingTower') {
      return false
    }
    const effect = each.effect as StackingTowerEffectUnion
    return effect.type !== 'finished' && effect.team === team
  })
  return latest?.moment.type === 'roundEffect'
    ? { id: latest.id, effect: latest.moment.effect as BrickDropped | BrickExpired }
    : undefined
}
