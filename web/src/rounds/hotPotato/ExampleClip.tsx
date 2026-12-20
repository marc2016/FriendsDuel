import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { potatoView } from '@/rounds/hotPotato/fixtures'
import { HotPotatoSpectatorView } from '@/rounds/hotPotato/HotPotatoSpectatorView'

const COOLING = potatoView({ taps: 2 })
const ALMOST = potatoView()
const THROWN = potatoView({ holder: 'Carla', taps: 0 })

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <HotPotatoSpectatorView key="cooling" content={COOLING} />,
        <HotPotatoSpectatorView key="almost" content={ALMOST} />,
        <HotPotatoSpectatorView key="thrown" content={THROWN} />,
      ]}
    />
  )
}
