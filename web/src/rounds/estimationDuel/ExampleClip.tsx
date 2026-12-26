import type { EstimationDuelView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { EstimationDuelSpectatorView } from '@/rounds/estimationDuel/EstimationDuelSpectatorView'

const ASKED: EstimationDuelView = {
  questionNumber: 1,
  questionCount: 5,
  question: 'Wie hoch ist die Zugspitze in Metern?',
  unit: 'Meter',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  estimated: [],
  ownEstimate: null,
  roundPoints: { RED: 0, BLUE: 0 },
  suspense: null,
  reveal: null,
}

const ESTIMATING: EstimationDuelView = { ...ASKED, estimated: ['Anna', 'Carla'] }

const REVEALED: EstimationDuelView = {
  ...ASKED,
  estimated: ['Anna', 'Ben', 'Carla', 'Dirk'],
  roundPoints: { RED: 0, BLUE: 10 },
  reveal: {
    answer: 2962,
    source: 'Bayerische Vermessungsverwaltung',
    asOf: '2024',
    estimates: [
      {
        nickname: 'Dirk',
        team: 'BLUE',
        value: 3000,
        distance: 38,
        percent: 1,
        closest: true,
        bullseye: false,
      },
      {
        nickname: 'Ben',
        team: 'RED',
        value: 2500,
        distance: 462,
        percent: 16,
        closest: false,
        bullseye: false,
      },
      {
        nickname: 'Carla',
        team: 'BLUE',
        value: 3500,
        distance: 538,
        percent: 18,
        closest: false,
        bullseye: false,
      },
      {
        nickname: 'Anna',
        team: 'RED',
        value: 2000,
        distance: 962,
        percent: 32,
        closest: false,
        bullseye: false,
      },
    ],
    winners: ['BLUE'],
    points: { BLUE: 10 },
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <EstimationDuelSpectatorView key="asked" content={ASKED} />,
        <EstimationDuelSpectatorView key="estimating" content={ESTIMATING} />,
        <EstimationDuelSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
