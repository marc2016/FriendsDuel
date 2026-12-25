import type { MapPinReveal, MapPinView } from '@/generated/messages'

export const PINNING: MapPinView = {
  placeNumber: 1,
  placeCount: 5,
  question: 'Kassel',
  showStates: true,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  locked: [],
  ownPin: null,
  roundPoints: { RED: 0, BLUE: 0 },
  reveal: null,
}

const REVEAL: MapPinReveal = {
  answer: 'Kassel',
  region: 'Hessen',
  source: 'Wikipedia: Kassel',
  latitude: 51.3158,
  longitude: 9.4979,
  pins: [
    {
      nickname: 'Dirk',
      team: 'BLUE',
      latitude: 51.1,
      longitude: 9.8,
      kilometres: 32,
      closest: true,
      bullseye: false,
    },
    {
      nickname: 'Anna',
      team: 'RED',
      latitude: 50.6,
      longitude: 9.0,
      kilometres: 87,
      closest: false,
      bullseye: false,
    },
    {
      nickname: 'Carla',
      team: 'BLUE',
      latitude: 52.4,
      longitude: 10.4,
      kilometres: 136,
      closest: false,
      bullseye: false,
    },
    {
      nickname: 'Ben',
      team: 'RED',
      latitude: 49.6,
      longitude: 11.2,
      kilometres: 226,
      closest: false,
      bullseye: false,
    },
  ],
  winners: ['BLUE'],
  points: { RED: 0, BLUE: 10 },
}

export const REVEALED: MapPinView = {
  ...PINNING,
  locked: ['Anna', 'Ben', 'Carla', 'Dirk'],
  roundPoints: { RED: 0, BLUE: 10 },
  reveal: REVEAL,
}
