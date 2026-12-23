import type { DrawingGuessView } from '@/generated/messages'
import { DrawingGuessSpectatorView } from '@/rounds/drawingGuess/DrawingGuessSpectatorView'
import { pieceText, type Point } from '@/rounds/drawingGuess/strokes'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'

const YELLOW = '4'
const CENTRE: Point = [500, 375]

function circle(radius: number): Point[] {
  return Array.from({ length: 25 }, (_, step) => {
    const angle = (step / 24) * 2 * Math.PI
    return [CENTRE[0] + radius * Math.cos(angle), CENTRE[1] + radius * Math.sin(angle)]
  })
}

function ray(index: number): Point[] {
  const angle = (index / 8) * 2 * Math.PI
  return [170, 260].map((distance) => [
    CENTRE[0] + distance * Math.cos(angle),
    CENTRE[1] + distance * Math.sin(angle),
  ])
}

const SUN = pieceText(1, YELLOW, circle(130))
const RAYS = Array.from({ length: 8 }, (_, index) => pieceText(index + 2, YELLOW, ray(index)))

const DRAWING: DrawingGuessView = {
  pictureNumber: 1,
  pictureCount: 4,
  phase: 'DRAWING',
  drawer: 'Anna',
  drawerTeam: 'RED',
  term: null,
  canSwap: false,
  stealing: false,
  stealAtRemainingSeconds: 30,
  strokes: [SUN],
  guesses: [{ player: 'Ben', team: 'RED', text: 'Ball', near: false }],
  ownNearGuesses: [],
  redPoints: 0,
  bluePoints: 0,
  result: null,
}

const MORE_DRAWN: DrawingGuessView = {
  ...DRAWING,
  strokes: [SUN, ...RAYS],
  guesses: [...DRAWING.guesses, { player: 'Ben', team: 'RED', text: 'Blume', near: false }],
}

const REVEALING: DrawingGuessView = {
  ...MORE_DRAWN,
  phase: 'REVEALING',
  term: 'Sonne',
  redPoints: 8,
  result: { guesser: 'Ben', team: 'RED', points: 8 },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <DrawingGuessSpectatorView key="drawing" content={DRAWING} />,
        <DrawingGuessSpectatorView key="more" content={MORE_DRAWN} />,
        <DrawingGuessSpectatorView key="revealing" content={REVEALING} />,
      ]}
    />
  )
}
