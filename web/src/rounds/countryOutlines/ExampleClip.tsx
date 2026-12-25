import { CountryOutlinesSpectatorView } from '@/rounds/countryOutlines/CountryOutlinesSpectatorView'
import { outlineView, REVEALED } from '@/rounds/countryOutlines/fixtures'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'

const FRAMES = [outlineView(0), outlineView(1), outlineView(2), REVEALED]

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={FRAMES.map((view) => (
        <CountryOutlinesSpectatorView key={view.hints} content={view} />
      ))}
    />
  )
}
