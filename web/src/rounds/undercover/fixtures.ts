import type { UndercoverView } from '@/generated/messages'

export const ON_CLUES: UndercoverView = {
  passNumber: 1,
  passCount: 2,
  phase: 'clue',
  players: [
    { number: 0, nickname: 'Anna', team: 'RED' },
    { number: 2, nickname: 'Carla', team: 'BLUE' },
    { number: 1, nickname: 'Ben', team: 'RED' },
    { number: 3, nickname: 'Dirk', team: 'BLUE' },
  ],
  ownNumber: 1,
  ownWord: 'Kaffee',
  clueRound: 1,
  clueRounds: 2,
  atClue: 'Ben',
  clues: [
    [
      { nickname: 'Anna', team: 'RED', text: 'heiß' },
      { nickname: 'Carla', team: 'BLUE', text: null },
    ],
  ],
  voted: [],
  ownVote: null,
  unmasked: null,
  roundPoints: { RED: 0, BLUE: 0 },
  suspense: null,
  reveal: null,
}

export const ON_VOTING: UndercoverView = {
  ...ON_CLUES,
  phase: 'voting',
  clueRound: null,
  atClue: null,
  clues: [
    [
      { nickname: 'Anna', team: 'RED', text: 'heiß' },
      { nickname: 'Carla', team: 'BLUE', text: 'Tasse' },
      { nickname: 'Ben', team: 'RED', text: 'Frühstück' },
      { nickname: 'Dirk', team: 'BLUE', text: 'morgens' },
    ],
    [
      { nickname: 'Anna', team: 'RED', text: 'Bohne' },
      { nickname: 'Carla', team: 'BLUE', text: 'Blätter' },
      { nickname: 'Ben', team: 'RED', text: 'wach' },
      { nickname: 'Dirk', team: 'BLUE', text: 'Milch' },
    ],
  ],
  voted: ['Anna'],
}

export const ON_REVEAL: UndercoverView = {
  ...ON_VOTING,
  phase: 'revealing',
  voted: [],
  unmasked: 'Carla',
  roundPoints: { RED: 20, BLUE: 20 },
  reveal: {
    spy: 'Carla',
    spyTeam: 'BLUE',
    civilianWord: 'Kaffee',
    undercoverWord: 'Tee',
    votes: [
      { voter: 'Anna', suspect: 'Carla' },
      { voter: 'Ben', suspect: 'Carla' },
      { voter: 'Dirk', suspect: 'Carla' },
      { voter: 'Carla', suspect: 'Ben' },
    ],
    unmasked: true,
    guess: 'Kakao',
    guessRight: false,
    guessAccepted: false,
    withoutPoints: false,
    points: { RED: 20, BLUE: 20 },
  },
}
