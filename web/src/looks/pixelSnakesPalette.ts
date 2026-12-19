// The colours of the pixel snakes field in the Pixel look: a dim checkered floor, the coins and
// the twelve snake colours the server draws lots for. They are the tower defense monster colours
// with green in place of yellow, which belongs to the coins.

export const PIXEL_SNAKES_PALETTE = {
  floor: '#1b1240',
  floorAlternate: '#20164b',
  wall: '#3d2d7a',
  coin: '#ffd23f',
  coinLight: '#fff0a0',
  coinShadow: '#a8790a',
  eye: '#0b0716',
  ownFrame: '#ffffff',
  crash: '#ff3b4f',
} as const

export const SNAKE_COLOURS: Record<string, string> = {
  pink: '#ff5fb0',
  orange: '#ffa12e',
  lime: '#c4f03a',
  violet: '#b77bff',
  cyan: '#3fe0e8',
  green: '#3ec46d',
  coral: '#ff7a6b',
  sky: '#5fb4ff',
  mint: '#9ff5c8',
  lavender: '#d9b8ff',
  peach: '#ffc59a',
  white: '#f2f0ff',
}

export function snakeColour(name: string) {
  return SNAKE_COLOURS[name] ?? SNAKE_COLOURS.white
}
