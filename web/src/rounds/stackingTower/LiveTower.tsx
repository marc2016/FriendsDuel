import type { StackingTowerTower, StackingTowerView } from '@/generated/messages'
import type { SignalAt } from '@/rounds/roundTypes'
import { TowerColumn } from '@/rounds/stackingTower/TowerColumn'
import { useSwing, type SwingState } from '@/rounds/stackingTower/useSwing'
import { useTowerMoment } from '@/rounds/stackingTower/useTowerMoments'

/** The swing of a tower on this device's clock, only while the bricks fall. */
export function useTowerSwing(
  view: StackingTowerView,
  tower: StackingTowerTower,
  signalAt: SignalAt,
): SwingState {
  const building = view.phase === 'building' || view.phase === 'closing'
  return useSwing(
    building ? signalAt : null,
    building ? tower.swing : null,
    view.buildEndMillis,
    view.rules,
  )
}

type LiveTowerProps = {
  view: StackingTowerView
  tower: StackingTowerTower
  signalAt: SignalAt
  size: 'large' | 'small'
  /** A swing measured outside, for a tower that has the drop button next to it. */
  swing?: SwingState
}

/** A tower with its brick swinging on this device's clock and the latest drop animated. */
export function LiveTower({ view, tower, signalAt, size, swing }: LiveTowerProps) {
  const own = useTowerSwing(view, tower, swing ? null : signalAt)
  const moment = useTowerMoment(tower.team)
  const shown = swing ?? own
  return (
    <TowerColumn
      tower={tower}
      rules={view.rules}
      swingX={view.phase === 'building' || view.phase === 'closing' ? shown.x : null}
      size={size}
      moment={moment}
    />
  )
}
