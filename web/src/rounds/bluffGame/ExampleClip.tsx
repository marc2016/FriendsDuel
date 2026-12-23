import type { BluffGameView } from '@/generated/messages'
import { BluffGameSpectatorView } from '@/rounds/bluffGame/BluffGameSpectatorView'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'

const BLUFFING: BluffGameView = {
  questionNumber: 1,
  questionCount: 5,
  question: 'Was ist ein „Zwickel“?',
  phase: 'bluffing',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  bluffed: ['Anna', 'Dirk'],
  voted: [],
  ownBluff: null,
  ownHint: null,
  ballot: [],
  ownVote: null,
  reveal: null,
  roundPoints: { RED: 0, BLUE: 0 },
}

const VOTING: BluffGameView = {
  ...BLUFFING,
  phase: 'voting',
  bluffed: [],
  voted: ['Carla'],
  ballot: [
    { number: 1, text: 'Ein kleiner Kuchen', own: false },
    { number: 2, text: 'Eine junge Bergziege', own: false },
    { number: 3, text: 'Ein keilförmiger Stoffeinsatz', own: false },
    { number: 4, text: 'Ein Haarknoten', own: false },
  ],
}

const TRUTH: BluffGameView = {
  ...VOTING,
  phase: 'revealing',
  voted: [],
  roundPoints: { RED: 25, BLUE: 5 },
  reveal: {
    step: 3,
    answers: [
      {
        number: 1,
        voters: [],
        authors: [{ nickname: 'Ben', team: 'RED' }],
        kind: 'bluff',
        points: 0,
      },
      {
        number: 2,
        voters: [{ nickname: 'Carla', team: 'BLUE' }],
        authors: [{ nickname: 'Anna', team: 'RED' }],
        kind: 'bluff',
        points: 5,
      },
      {
        number: 3,
        voters: [
          { nickname: 'Anna', team: 'RED' },
          { nickname: 'Ben', team: 'RED' },
        ],
        authors: [],
        kind: 'truth',
        points: 20,
      },
      {
        number: 4,
        voters: [{ nickname: 'Dirk', team: 'BLUE' }],
        authors: [],
        kind: 'decoy',
        points: 0,
      },
    ],
    truth: 'Ein keilförmiger Stoffeinsatz',
    source: 'Duden online',
    variants: [],
    hitTruth: [],
    points: { RED: 25, BLUE: 5 },
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <BluffGameSpectatorView key="bluffing" content={BLUFFING} />,
        <BluffGameSpectatorView key="voting" content={VOTING} />,
        <BluffGameSpectatorView key="truth" content={TRUTH} />,
      ]}
    />
  )
}
