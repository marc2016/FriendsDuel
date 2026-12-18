import type { BluffGameView } from '@/generated/messages'

const PLAYERS: BluffGameView['players'] = [
  { nickname: 'Anna', team: 'RED' },
  { nickname: 'Ben', team: 'RED' },
  { nickname: 'Carla', team: 'BLUE' },
  { nickname: 'Dirk', team: 'BLUE' },
]

export const ON_BLUFFING: BluffGameView = {
  questionNumber: 1,
  questionCount: 5,
  question: 'Was ist ein „Pömpel“?',
  phase: 'bluffing',
  players: PLAYERS,
  bluffed: ['Anna'],
  voted: [],
  ownBluff: null,
  ownHint: null,
  ballot: [],
  ownVote: null,
  reveal: null,
  roundPoints: { RED: 0, BLUE: 0 },
}

export const ON_VOTING: BluffGameView = {
  ...ON_BLUFFING,
  phase: 'voting',
  bluffed: [],
  voted: ['Carla'],
  ownBluff: 'Klobürste',
  ballot: [
    { number: 1, text: 'Sitzsack', own: false },
    { number: 2, text: 'Klobürste', own: true },
    { number: 3, text: 'Saugglocke', own: false },
    { number: 4, text: 'Ofenhaken', own: false },
    { number: 5, text: 'Spucknapf', own: false },
  ],
}

export const ON_TRUTH: BluffGameView = {
  ...ON_VOTING,
  phase: 'revealing',
  voted: [],
  ownVote: 3,
  roundPoints: { RED: 15, BLUE: 10 },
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
          { nickname: 'Dirk', team: 'BLUE' },
        ],
        authors: [],
        kind: 'truth',
        points: 20,
      },
      {
        number: 4,
        voters: [{ nickname: 'Ben', team: 'RED' }],
        authors: [],
        kind: 'decoy',
        points: 0,
      },
      {
        number: 5,
        voters: [],
        authors: [{ nickname: 'Dirk', team: 'BLUE' }],
        kind: 'bluff',
        points: 0,
      },
    ],
    truth: 'Saugglocke',
    source: 'Duden online',
    variants: ['Pümpel'],
    hitTruth: [],
    points: { RED: 15, BLUE: 10 },
  },
}

export const ON_VOTERS: BluffGameView = {
  ...ON_TRUTH,
  reveal: {
    ...ON_TRUTH.reveal!,
    step: 1,
    answers: ON_TRUTH.reveal!.answers.map((answer) => ({
      ...answer,
      authors: null,
      kind: null,
      points: null,
    })),
    truth: null,
    source: null,
    variants: null,
    hitTruth: null,
    points: null,
  },
}
