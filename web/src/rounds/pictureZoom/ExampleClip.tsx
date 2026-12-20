import type { PictureZoomView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import apple from '@/rounds/pictureZoom/example/apple.svg'
import { pictureName, roundScores, TEAM_NAMES } from '@/rounds/pictureZoom/names'
import { PhaseBadge } from '@/rounds/pictureZoom/PhaseBadge'
import { WrongAnswers } from '@/rounds/pictureZoom/WrongAnswers'
import { ZoomImage } from '@/rounds/pictureZoom/ZoomImage'
import { GoldCounter } from '@/rounds/show/GoldCounter'

const ZOOMING: PictureZoomView = {
  phase: 'zooming',
  pictureNumber: 1,
  pictureCount: 5,
  stage: 1,
  stageSeconds: 2.5,
  imageUrl: apple,
  nextImageUrl: apple,
  zoomFrom: { left: 0.35, top: 0.4, size: 0.3 },
  pointsNow: 60,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongAnswers: [],
  solution: null,
  scores: { RED: 0, BLUE: 0 },
}

const WRONG: PictureZoomView = {
  ...ZOOMING,
  stage: 2,
  pointsNow: 48,
  lockedOut: ['Ben'],
  wrongAnswers: [{ player: 'Ben', text: 'Ball', tooGeneral: false }],
}

const ANSWERING: PictureZoomView = {
  ...WRONG,
  phase: 'answering',
  nextImageUrl: null,
  zoomFrom: null,
  answering: 'Carla',
  answeringTeam: 'BLUE',
}

const SOLVED: PictureZoomView = {
  ...ANSWERING,
  phase: 'resolving',
  answering: null,
  answeringTeam: null,
  solution: {
    answer: 'Apfel',
    solvedBy: 'Carla',
    team: 'BLUE',
    points: 48,
    author: null,
    licence: '',
    licenceUrl: null,
    filePage: '',
  },
  scores: { RED: 0, BLUE: 48 },
}

// The real view credits the picture on Wikimedia Commons; the example draws its own.
function ExampleFrame({ view }: { view: PictureZoomView }) {
  const { solution } = view
  return (
    <div className="flex h-full w-full gap-[3cqmin] overflow-hidden p-[2cqmin] [container-type:size]">
      <ZoomImage
        view={view}
        className="h-full max-w-[62cqw] shrink-0 basis-[62cqw]"
        frameClassName="panel rounded-[1.6cqmin] shadow-glow"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-[2.4cqmin] rounded-[2cqmin] bg-ink/80 p-[2cqmin]">
        <p className="text-round-label font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {pictureName(view)}
        </p>
        <PhaseBadge view={view} />
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-[2.4cqmin] text-center">
          {solution?.team ? (
            <>
              <h2 className="font-display text-[7cqmin] text-gold">{solution.answer}</h2>
              <p className="text-round-line font-semibold">
                {solution.solvedBy} lag richtig: {solution.points} Punkte für{' '}
                {TEAM_NAMES[solution.team]}
              </p>
            </>
          ) : (
            <GoldCounter label="Punkte" value={view.pointsNow} large />
          )}
          <WrongAnswers view={view} className="text-round-note" />
        </div>
        <p className="text-right text-round-caption text-muted-foreground">
          Punkte dieser Runde: {roundScores(view)}
        </p>
      </div>
    </div>
  )
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[ZOOMING, WRONG, ANSWERING, SOLVED].map((view) => (
        <ExampleFrame key={view.phase + view.stage} view={view} />
      ))}
    />
  )
}
