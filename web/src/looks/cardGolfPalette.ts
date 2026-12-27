import type { Team } from '@/generated/messages'

export type GroundLetter = 'F' | 'R' | 'B' | 'G'

// The colours of the golf course: two shades of each ground, so that the fields can be counted.
export const CARD_GOLF_PALETTE = {
  ground: {
    F: { light: '#46b04f', dark: '#3fa348', mark: '#3a9743', deep: '#3a9743' },
    R: { light: '#1f6b3a', dark: '#1b6035', mark: '#2c8a4b', deep: '#134726' },
    B: { light: '#f0d58a', dark: '#e6c878', mark: '#cfae5c', deep: '#fff0b8' },
    G: { light: '#8fe36a', dark: '#84d960', mark: '#84d960', deep: '#84d960' },
  } satisfies Record<GroundLetter, Record<'light' | 'dark' | 'mark' | 'deep', string>>,
  tee: '#ff4b5e',
  cup: '#0b0716',
  pole: '#f4f0ff',
  flag: '#ff4b5e',
  outline: '#0b0716',
  shine: '#ffffff',
  reach: '#ffd23f',
  own: '#ffd23f',
} as const

export const BALLS: Record<Team, string> = { RED: '#ff6b7b', BLUE: '#5fb0ff' }
