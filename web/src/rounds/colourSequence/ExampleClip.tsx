import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { OVER, REPEATING, WATCHING } from '@/rounds/colourSequence/fixtures'
import { ColourSequenceSpectatorView } from '@/rounds/colourSequence/ColourSequenceSpectatorView'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <ColourSequenceSpectatorView key="watching" content={WATCHING} />,
        <ColourSequenceSpectatorView key="repeating" content={REPEATING} />,
        <ColourSequenceSpectatorView key="over" content={OVER} />,
      ]}
    />
  )
}
