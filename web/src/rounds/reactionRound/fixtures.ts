import type { ReactionRoundView } from '@/generated/messages'

export const WAITING: ReactionRoundView = {
  heatNumber: 2,
  heatCount: 5,
  phase: 'waiting',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  ownPress: null,
  roundPoints: { RED: 10, BLUE: 0 },
  result: null,
}

export const SCORED: ReactionRoundView = {
  ...WAITING,
  phase: 'showing',
  ownPress: 312,
  roundPoints: { RED: 10, BLUE: 10 },
  result: {
    ranking: [
      { nickname: 'Carla', team: 'BLUE', outcome: 'TIME', millis: 241, winner: true },
      { nickname: 'Anna', team: 'RED', outcome: 'TIME', millis: 312, winner: false },
      { nickname: 'Ben', team: 'RED', outcome: 'FALSE_START', millis: null, winner: false },
      { nickname: 'Dirk', team: 'BLUE', outcome: 'NO_TIME', millis: null, winner: false },
    ],
    winners: ['BLUE'],
    points: { BLUE: 10 },
  },
}
