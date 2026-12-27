import type { IslandResource, Team } from '@/generated/messages'

// The colours of the island duel: a sunny island in a calm sea.
export const ISLAND_PALETTE = {
  ink: '#0b0716',
  sea: '#1b4f8f',
  wave: '#2f6db3',
  shallow: '#3f8fd0',
  sand: '#ecd08a',
  sandShade: '#c79f58',
  die: '#fff8e6',
  dieShade: '#cdbfa0',
  pip: '#1a1026',
  shine: '#fff6c8',
  hot: '#ffd23f',
  hotShade: '#d9930f',
  window: '#ffe58a',
  wall: '#f3e6c8',
  wallShade: '#c9b48c',
} as const

type Tones = { base: string; light: string; dark: string }

export const FIELD_TONES: Record<IslandResource, Tones> = {
  WOOD: { base: '#2f7d46', light: '#4fa85f', dark: '#1d5532' },
  CLAY: { base: '#b8623a', light: '#d98455', dark: '#863f22' },
  GRAIN: { base: '#d9a72c', light: '#f3cf5c', dark: '#a87514' },
  STONE: { base: '#717a92', light: '#a3adc4', dark: '#4a5168' },
}

export const TEAM_TONES: Record<Team, Tones> = {
  RED: { base: '#ff4b5e', light: '#ff98a2', dark: '#a81f35' },
  BLUE: { base: '#3f9bff', light: '#a6d2ff', dark: '#1c58ad' },
}
