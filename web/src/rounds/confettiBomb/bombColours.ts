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

export const COLOUR_STROKES: Record<BombColour, string> = {
  RED: 'stroke-bomb-red',
  BLUE: 'stroke-bomb-blue',
  YELLOW: 'stroke-bomb-yellow',
  GREEN: 'stroke-bomb-green',
  WHITE: 'stroke-bomb-snow',
  PURPLE: 'stroke-bomb-purple',
}
