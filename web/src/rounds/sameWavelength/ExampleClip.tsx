import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { wavelengthView } from '@/rounds/sameWavelength/fixtures'
import { SameWavelengthSpectatorView } from '@/rounds/sameWavelength/SameWavelengthSpectatorView'

const HINTING = wavelengthView({ phase: 'HINTING', hint: null })
const ADJUSTING = wavelengthView({
  pointers: [
    { player: 'Ben', position: 41, locked: false },
    { player: 'Eva', position: 29, locked: true },
  ],
})
const REVEALED = wavelengthView({
  phase: 'REVEALED',
  target: 29,
  pointers: ADJUSTING.pointers.map((pointer) => ({ ...pointer, locked: true })),
  result: { middle: 35, points: 3, side: 'LEFT', sidePoints: 1 },
  roundPoints: { RED: 7, BLUE: 2 },
})

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <SameWavelengthSpectatorView key="hinting" content={HINTING} />,
        <SameWavelengthSpectatorView key="adjusting" content={ADJUSTING} />,
        <SameWavelengthSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
