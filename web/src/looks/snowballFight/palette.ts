import type { Team } from '@/generated/messages'

// The colours of the snowball fight: a snowy field in the evening light.

export const SNOWBALL_FIGHT_PALETTE = {
  ink: '#05030c',
  gold: '#ffd23f',
  bad: '#ff8a96',
  white: '#ffffff',
  sky: '#2b3f7a',
  textEdge: '#05030c',
  shadow: '#5f86b4',
  frozen: '#7fd4ff',
  aim: '#ffd23f',
  noBall: '#4a4270',
} as const

export const NAMES: Record<Team, string> = { RED: '#ff9aa4', BLUE: '#9ad4ff' }
