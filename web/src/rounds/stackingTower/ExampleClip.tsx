import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { towerView } from '@/rounds/stackingTower/fixtures'
import { StackingTowerSpectatorView } from '@/rounds/stackingTower/StackingTowerSpectatorView'

const BUILDING = towerView()

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <StackingTowerSpectatorView key="building" content={BUILDING} />,
        <StackingTowerSpectatorView key="later" content={BUILDING} signalAt={0} />,
      ]}
    />
  )
}
