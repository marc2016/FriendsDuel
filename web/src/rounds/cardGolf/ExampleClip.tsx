import { CardGolfSpectatorView } from '@/rounds/cardGolf/CardGolfSpectatorView'
import { SCORED, TEE_OFF, UNDER_WAY } from '@/rounds/cardGolf/fixtures'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <CardGolfSpectatorView key="hole" content={TEE_OFF} />,
        <CardGolfSpectatorView key="hole" content={UNDER_WAY} />,
        <CardGolfSpectatorView key="hole" content={SCORED} />,
      ]}
    />
  )
}
