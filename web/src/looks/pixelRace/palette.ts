import type { TrackId } from '@/generated/messages'

// The colours of the pixel race: the ground of each track, the road, and one colour for each car.

export const PIXEL_RACE_PALETTE = {
  ink: '#0b0716',
  road: '#4a4560',
  roadDot: '#544f6c',
  roadLine: '#b9b0e8',
  kerb: '#ff3b4f',
  kerbLight: '#f4f0ff',
  white: '#ffffff',
  glass: '#bfeaff',
  light: '#fff2b0',
  tail: '#ff3b4f',
  box: '#ffd23f',
  oil: '#14101f',
  oilShine: '#6b5ad0',
  oilGlint: '#3fdc7a',
  banana: '#ffe14a',
  bananaDark: '#b0842a',
  flame: '#ffa12e',
  flameLight: '#ffe14a',
  bubble: '#9ad8ff',
  smoke: '#cfc8e8',
  plate: '#0b0716',
  off: '#2a2440',
  red: '#ff3b4f',
  green: '#3fdc7a',
} as const

type Ground = { plain: string; other: string; edge: string; bush: string; bushLight: string }

export const GROUNDS: Record<TrackId, Ground> = {
  WALDSEE: {
    plain: '#2b7a45',
    other: '#286f40',
    edge: '#1f5a34',
    bush: '#1f8a47',
    bushLight: '#46bf62',
  },
  WUESTE: {
    plain: '#c99a52',
    other: '#c0904a',
    edge: '#9a6f34',
    bush: '#3a8a4a',
    bushLight: '#6fc06a',
  },
  SCHNEE: {
    plain: '#a9bfe0',
    other: '#a0b6d8',
    edge: '#7f94ba',
    bush: '#2c6b5a',
    bushLight: '#eef4ff',
  },
}

export const WATER = { deep: '#2f8ac8', shine: '#9ad8ff' } as const
export const TRUNK = '#7a4a2a'

export const TEAM_PLATES = { RED: '#ff4d5e', BLUE: '#4db8ff' } as const

/** The colours of the cars, the clearly different ones first. */
const CARS = [
  '#ff5a6e',
  '#ffe14a',
  '#3fe0e8',
  '#b77bff',
  '#4be36b',
  '#ffa12e',
  '#ff7fd0',
  '#5f8cff',
  '#f2f0ff',
  '#a8d86a',
  '#d08a5a',
  '#8fa0b8',
]

export function carColour(number: number) {
  return CARS[number % CARS.length]
}

/** A colour as the number that Phaser wants. */
export function numberOf(colour: string) {
  return parseInt(colour.slice(1), 16)
}
