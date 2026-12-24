import type { SockColour, Team } from '@/generated/messages'

// The colours of the sock hunt: a backyard by day.

export const SOCK_HUNT_PALETTE = {
  ink: '#05030c',
  white: '#ffffff',
  gold: '#ffd23f',
  bad: '#ff8a96',
  sky: '#4fa8e8',
  textEdge: '#05030c',
  noPeg: '#4a4270',
} as const

/** The plain colour of a sock and the one of its cuff, toe and pattern. */
export const SOCKS: Record<SockColour, { plain: string; light: string }> = {
  RED: { plain: '#ff4a5e', light: '#ffd6da' },
  BLUE: { plain: '#2f8aff', light: '#d6e8ff' },
  GREEN: { plain: '#2fbf6a', light: '#e6ffd0' },
  VIOLET: { plain: '#a06aff', light: '#ffe14a' },
  ORANGE: { plain: '#ff9a2e', light: '#fff0c8' },
  GOLD: { plain: '#ffd23f', light: '#fff8d0' },
}

/** The star beside a sock whose partner the team already has. */
export const WANTED_BY: Record<Team, string> = { RED: '#ff4d5e', BLUE: '#4db8ff' }
