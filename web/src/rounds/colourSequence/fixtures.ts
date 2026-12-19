import type { ColourSequenceView } from '@/generated/messages'

export const WATCHING: ColourSequenceView = {
  phase: 'watching',
  length: 4,
  step: 2,
  lit: 'GREEN',
  showOnPhones: true,
  players: [
    { nickname: 'Anna', team: 'RED', taps: 0, done: false, outAt: null, removed: false },
    { nickname: 'Ben', team: 'RED', taps: 0, done: false, outAt: 3, removed: false },
    { nickname: 'Carla', team: 'BLUE', taps: 0, done: false, outAt: null, removed: false },
  ],
  myTaps: [],
  me: 'Anna',
  winners: [],
}

export const REPEATING: ColourSequenceView = {
  ...WATCHING,
  phase: 'repeating',
  step: 0,
  lit: null,
  players: [
    { nickname: 'Anna', team: 'RED', taps: 1, done: false, outAt: null, removed: false },
    { nickname: 'Ben', team: 'RED', taps: 0, done: false, outAt: 3, removed: false },
    { nickname: 'Carla', team: 'BLUE', taps: 4, done: true, outAt: null, removed: false },
  ],
  myTaps: ['RED'],
}

export const OVER: ColourSequenceView = {
  ...REPEATING,
  phase: 'over',
  myTaps: [],
  players: [
    { nickname: 'Anna', team: 'RED', taps: 2, done: false, outAt: 4, removed: false },
    { nickname: 'Ben', team: 'RED', taps: 0, done: false, outAt: 3, removed: false },
    { nickname: 'Carla', team: 'BLUE', taps: 4, done: true, outAt: null, removed: false },
  ],
  winners: ['BLUE'],
}
