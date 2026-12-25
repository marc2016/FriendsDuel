import type { PosterRoundView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PosterStudio } from '@/rounds/poster/PosterStudio'
import fewSquares from '@/rounds/posterRound/example/poster-few-squares.svg'
import moreSquares from '@/rounds/posterRound/example/poster-more-squares.svg'
import sharpPoster from '@/rounds/posterRound/example/poster.svg'

const FEW_SQUARES: PosterRoundView = {
  phase: 'revealing',
  posterNumber: 1,
  posterCount: 5,
  imageUrl: fewSquares,
  stage: 2,
  revealMode: 'TILES',
  fromTmdb: false,
  pointsNow: 47,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongTitles: [],
  options: null,
  solution: null,
  scores: { RED: 0, BLUE: 0 },
}

const MORE_SQUARES: PosterRoundView = {
  ...FEW_SQUARES,
  imageUrl: moreSquares,
  stage: 10,
  pointsNow: 33,
  lockedOut: ['Ben'],
  wrongTitles: [{ player: 'Ben', text: 'Tiefsee' }],
}

const ANSWERING: PosterRoundView = {
  ...MORE_SQUARES,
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
    points: 33,
  },
  scores: { RED: 0, BLUE: 33 },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[FEW_SQUARES, MORE_SQUARES, ANSWERING, RESOLVED].map((view) => (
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
