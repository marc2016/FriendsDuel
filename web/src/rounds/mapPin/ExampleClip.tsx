import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PINNING, REVEALED } from '@/rounds/mapPin/fixtures'
import { MapPinSpectatorView } from '@/rounds/mapPin/MapPinSpectatorView'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <MapPinSpectatorView key="asked" content={PINNING} />,
        <MapPinSpectatorView
          key="pinning"
          content={{ ...PINNING, locked: ['Anna', 'Carla', 'Dirk'] }}
        />,
        <MapPinSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
