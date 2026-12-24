import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PLACING, REVEALED, STEALING } from '@/rounds/timeline/fixtures'
import { TimelineSpectatorView } from '@/rounds/timeline/TimelineSpectatorView'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <TimelineSpectatorView key="placing" content={PLACING} />,
        <TimelineSpectatorView key="stealing" content={STEALING} />,
        <TimelineSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
