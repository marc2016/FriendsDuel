import type { EstimationDuelView } from '@/generated/messages'

export const HAMBURG: EstimationDuelView = {
  questionNumber: 2,
  questionCount: 5,
  question: 'Wie viele Brücken hat Hamburg?',
  unit: 'Brücken',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  estimated: ['Anna', 'Carla'],
  ownEstimate: null,
  roundPoints: { RED: 10, BLUE: 0 },
  suspense: null,
  reveal: null,
}

export const HAMBURG_REVEALED: EstimationDuelView = {
  ...HAMBURG,
  estimated: ['Anna', 'Ben', 'Carla', 'Dirk'],
  ownEstimate: 800,
  roundPoints: { RED: 10, BLUE: 10 },
  reveal: {
    answer: 2500,
    source: 'Freie und Hansestadt Hamburg',
    asOf: '2024',
    estimates: [
      {
        nickname: 'Dirk',
        team: 'BLUE',
        value: 2200,
        distance: 300,
        percent: 12,
        closest: true,
        bullseye: false,
      },
      {
        nickname: 'Ben',
        team: 'RED',
        value: 3000,
        distance: 500,
        percent: 20,
        closest: false,
        bullseye: false,
      },
      {
        nickname: 'Carla',
        team: 'BLUE',
        value: 1500,
        distance: 1000,
        percent: 40,
        closest: false,
        bullseye: false,
      },
      {
        nickname: 'Anna',
        team: 'RED',
        value: 800,
        distance: 1700,
        percent: 68,
        closest: false,
        bullseye: false,
      },
    ],
    winners: ['BLUE'],
    points: { RED: 0, BLUE: 10 },
  },
}
