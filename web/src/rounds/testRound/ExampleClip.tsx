import type { TestRoundView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { TestRoundSpectatorView } from '@/rounds/testRound'

const FRAMES: TestRoundView[] = [{ firstBuzzer: null }, { firstBuzzer: 'Anna' }]

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={FRAMES.map((content, index) => (
        <TestRoundSpectatorView key={index} content={content} />
      ))}
    />
  )
}
