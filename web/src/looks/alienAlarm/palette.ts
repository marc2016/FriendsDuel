import { shade } from '@/looks/towerDefensePalette'

// The colours of the alien alarm: the dark moon, the station and one colour for each attacker.

export const ALIEN_ALARM_PALETTE = {
  ink: '#05030c',
  night: '#0b0a1e',
  full: '#3fffb0',
  half: '#ffd23f',
  empty: '#ff4d5e',
  white: '#ffffff',
  spark: '#ffd23f',
  selected: '#ffd23f',
  textEdge: '#05030c',
  text: '#f4f0ff',
  lockRim: '#8a80a8',
} as const

export const LASERS = { RED: '#ff4d5e', BLUE: '#4db8ff' } as const

/** The colours of the attackers, the clearly different ones first. */
export const ATTACKERS = [
  '#b77bff',
  '#4be36b',
  '#ffa12e',
  '#3fe0e8',
  '#ff5fb0',
  '#ffe14a',
  '#5f8cff',
  '#ff7a6b',
  '#9ff5c8',
  '#d9b8ff',
  '#ffc59a',
  '#f2f0ff',
]

export function attackerColour(number: number) {
  return ATTACKERS[number % ATTACKERS.length]
}

/** The colour of what is left of the station. */
export function energyColour(percent: number) {
  const { full, half, empty } = ALIEN_ALARM_PALETTE
  return percent > 50 ? full : percent > 25 ? half : empty
}

export function dimmed(colour: string) {
  return shade(colour, -0.62)
}

/** A colour as the number that Phaser wants. */
export function numberOf(colour: string) {
  return parseInt(colour.slice(1), 16)
}
