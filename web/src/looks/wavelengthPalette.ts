import { SNAKE_COLOURS } from '@/looks/pixelSnakesPalette'

// The colours of the dial in "Gleiche Welle". The fan runs from cold at the left end to warm at the
// right one; the target shines in yellow, orange and coral.
export const WAVELENGTH_PALETTE = {
  ink: '#05030c',
  rim: '#c9bff0',
  mark: '#f4f0ff',
  floor: '#5a5070',
  floorLight: '#8a80a8',
  fan: ['#17305c', '#1d2f5d', '#272a58', '#322650', '#3f2149', '#4a1d42', '#531a36', '#5e1727'],
  fanAlternate: [
    '#132a52',
    '#192953',
    '#22254e',
    '#2c2147',
    '#381d41',
    '#42193a',
    '#4a1730',
    '#541422',
  ],
  bullseye: '#ffd23f',
  near: '#ffa12e',
  edge: '#ff7a5a',
  needle: '#ff3b4f',
  needleLight: '#ff8a96',
  left: '#8cc8ff',
  right: '#ff9a9f',
} as const

const POINTER_COLOURS = ['lime', 'cyan', 'pink', 'white', 'violet', 'mint', 'peach', 'sky'].map(
  (name) => SNAKE_COLOURS[name],
)

/** The colour of the pointer at this place of the list; the same on every device. */
export function pointerColour(index: number) {
  return POINTER_COLOURS[index % POINTER_COLOURS.length]
}
