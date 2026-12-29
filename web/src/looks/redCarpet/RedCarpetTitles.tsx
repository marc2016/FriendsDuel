import type { Arrival, IntroMoment } from './introTimeline'
import { INTRO_CLOSING_MILLIS } from './introTimeline'
import { SCENE_HEIGHT, SCENE_WIDTH, progress } from './choreography'
import { ClosingTitle, LowerThird, OpeningTitle, SOFT_INTRO_BACKGROUND } from './SoftRedCarpetScene'

type RedCarpetTitlesProps = { moment: IntroMoment; arrivals: Arrival[] }

// The writing over the arrival that Godot draws in the 3D-Show: the titles, who is arriving and
// the fade at the end, in the round lettering of Trickfilm. The picture behind it stays free.
export function RedCarpetTitles({ moment, arrivals }: RedCarpetTitlesProps) {
  const t = moment.at
  const arrival = moment.part === 'arrival' ? arrivals[moment.index] : undefined
  const fade =
    moment.part === 'closing' ? progress(t, INTRO_CLOSING_MILLIS - 600, INTRO_CLOSING_MILLIS) : 0
  return (
    <div data-testid="red-carpet-titles" className="absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{ backgroundColor: SOFT_INTRO_BACKGROUND, opacity: fade }}
      />
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 size-full overflow-hidden"
      >
        {arrival && <LowerThird arrival={arrival} t={t} />}
        {moment.part === 'opening' && <OpeningTitle t={t} />}
        {moment.part === 'closing' && <ClosingTitle t={t} />}
      </svg>
    </div>
  )
}
