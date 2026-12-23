import type { PosterRoundView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PosterStudio } from '@/rounds/poster/PosterStudio'
import coarsePoster from '@/rounds/posterRound/example/poster-coarse.svg'
import mediumPoster from '@/rounds/posterRound/example/poster-medium.svg'
import sharpPoster from '@/rounds/posterRound/example/poster.svg'

const COARSE: PosterRoundView = {
  phase: 'revealing',
  posterNumber: 1,
  posterCount: 5,
  imageUrl: coarsePoster,
  stage: 1,
  revealMode: 'PIXELS',
  pointsNow: 50,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongTitles: [],
  options: null,
  solution: null,
  scores: { RED: 0, BLUE: 0 },
}

const MEDIUM: PosterRoundView = {
  ...COARSE,
  imageUrl: mediumPoster,
  stage: 2,
  pointsNow: 35,
  lockedOut: ['Ben'],
  wrongTitles: [{ player: 'Ben', text: 'Tiefsee' }],
}

const ANSWERING: PosterRoundView = {
  ...MEDIUM,
  phase: 'answering',
  answering: 'Carla',
  answeringTeam: 'BLUE',
}

const RESOLVED: PosterRoundView = {
  ...ANSWERING,
  phase: 'resolved',
  imageUrl: sharpPoster,
  answering: null,
  answeringTeam: null,
  solution: {
    title: 'Kleiner Fisch, großes Meer',
    originalTitle: 'Kleiner Fisch, großes Meer',
    solvedBy: 'Carla',
    team: 'BLUE',
    points: 35,
  },
  scores: { RED: 0, BLUE: 35 },
}

// Without the frame of the real view, which credits TMDB for posters the example does not use.
export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[COARSE, MEDIUM, ANSWERING, RESOLVED].map((view) => (
        <div
          key={view.phase + view.stage}
          className="flex h-full w-full flex-col overflow-hidden [container-type:size]"
        >
          <PosterStudio view={view} />
        </div>
      ))}
    />
  )
}
