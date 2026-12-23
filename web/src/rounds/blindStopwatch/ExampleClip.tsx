import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { RUNNING, SHOWING } from '@/rounds/blindStopwatch/fixtures'
import { BlindStopwatchSpectatorView } from '@/rounds/blindStopwatch/BlindStopwatchSpectatorView'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <BlindStopwatchSpectatorView key="running" content={RUNNING} />,
        <BlindStopwatchSpectatorView key="showing" content={SHOWING} />,
      ]}
    />
  )
}
