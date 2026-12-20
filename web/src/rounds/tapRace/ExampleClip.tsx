import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { lane, soloView } from '@/rounds/tapRace/fixtures'
import { TapRaceSpectatorView } from '@/rounds/tapRace/TapRaceSpectatorView'

const START = soloView({
  lanes: [lane('Anna', 10), lane('Ben', 14), lane('Carla', 8), lane('Dirk', 12)],
})
const MIDWAY = soloView()
const FINISH = soloView({
  lanes: [
    lane('Anna', 120, { place: 1, finished: true }),
    lane('Ben', 112, { place: 2 }),
    lane('Carla', 96, { place: 4 }),
    lane('Dirk', 104, { place: 3 }),
  ],
})

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <TapRaceSpectatorView key="start" content={START} />,
        <TapRaceSpectatorView key="midway" content={MIDWAY} />,
        <TapRaceSpectatorView key="finish" content={FINISH} />,
      ]}
    />
  )
}
