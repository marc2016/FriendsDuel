import type { PictureWhispersShownStep, PictureWhispersView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PENGUIN_WITH_PIZZA, WAITER_WITH_CAKE } from '@/rounds/pictureWhispers/exampleDrawings'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'

const PASSING: PictureWhispersView = {
  phase: 'PASSING',
  passNumber: 1,
  passCount: 3,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dennis', team: 'BLUE' },
  ],
  done: ['Carla'],
  offer: null,
  task: null,
  chain: null,
}

const EMPTY = { sentence: null, strokes: null, votes: null }

const STEPS: PictureWhispersShownStep[] = [
  { ...EMPTY, player: 'Anna', team: 'RED', sentence: 'Ein Pinguin bestellt Pizza' },
  { ...EMPTY, player: 'Carla', team: 'BLUE', strokes: PENGUIN_WITH_PIZZA },
  { ...EMPTY, player: 'Ben', team: 'RED', sentence: 'Ein Kellner serviert Torte' },
  { ...EMPTY, player: 'Dennis', team: 'BLUE', strokes: WAITER_WITH_CAKE },
]

function showing(steps: PictureWhispersShownStep[]): PictureWhispersView {
  return {
    ...PASSING,
    phase: 'SHOWING',
    done: [],
    chain: {
      owner: 'Anna',
      number: 1,
      count: 4,
      stepCount: 4,
      steps,
      ownStep: null,
      ownVote: null,
    },
  }
}

const VOTES = [0, 1, 0, 3]
const RESULT: PictureWhispersView = {
  ...showing(STEPS.map((step, index) => ({ ...step, votes: VOTES[index] }))),
  phase: 'RESULT',
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <PictureWhispersSpectatorView key="passing" content={PASSING} />,
        <PictureWhispersSpectatorView key="two steps" content={showing(STEPS.slice(0, 2))} />,
        <PictureWhispersSpectatorView key="all steps" content={showing(STEPS)} />,
        <PictureWhispersSpectatorView key="votes" content={RESULT} />,
      ]}
    />
  )
}
