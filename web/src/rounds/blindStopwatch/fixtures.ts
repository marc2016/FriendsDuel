import type { BlindStopwatchView } from '@/generated/messages'

export const RUNNING: BlindStopwatchView = {
  roundNumber: 1,
  roundCount: 3,
  phase: 'running',
  target: 10,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  stopped: false,
  roundPoints: { RED: 0, BLUE: 0 },
  result: null,
}

export const SHOWING: BlindStopwatchView = {
  ...RUNNING,
  phase: 'showing',
  roundPoints: { RED: 0, BLUE: 15 },
  result: {
    target: 10,
    ranking: [
      { nickname: 'Dirk', team: 'BLUE', hundredths: 994, deviation: -6, best: true },
      { nickname: 'Anna', team: 'RED', hundredths: 1012, deviation: 12, best: false },
      { nickname: 'Ben', team: 'RED', hundredths: 1031, deviation: 31, best: false },
      { nickname: 'Carla', team: 'BLUE', hundredths: null, deviation: null, best: false },
    ],
    winners: ['BLUE'],
    points: { BLUE: 15 },
  },
}
