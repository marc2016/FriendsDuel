import type { BombColour } from '@/generated/messages'

export const COLOUR_BACKGROUNDS: Record<BombColour, string> = {
  RED: 'bg-bomb-red',
  BLUE: 'bg-bomb-blue',
  YELLOW: 'bg-bomb-yellow',
  GREEN: 'bg-bomb-green',
  WHITE: 'bg-bomb-snow',
  PURPLE: 'bg-bomb-purple',
}

export const COLOUR_FILLS: Record<BombColour, string> = {
  RED: 'fill-bomb-red',
  BLUE: 'fill-bomb-blue',
  YELLOW: 'fill-bomb-yellow',
  GREEN: 'fill-bomb-green',
  WHITE: 'fill-bomb-snow',
  PURPLE: 'fill-bomb-purple',
}
