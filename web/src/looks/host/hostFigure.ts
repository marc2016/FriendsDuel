// The show host belongs to the look Pixel: a fixed figure on the grid of the player figures, in a
// golden suit with a red bow tie, holding the microphone up. Only this figure knows its colours.
import type { DrawnLayer, Run } from '@/avatar/pixel/pixelFigure'

const SKIN = '#e8b890'
const HAIR = '#2a1a10'
const SUIT = '#ffd23f'
const SUIT_EDGE = '#b8862a'
const SHIRT = '#fff4c0'
const BOW_TIE = '#ff3f5a'
const TROUSERS = '#1a1030'
const SHOES = '#e8e2ff'
const EYES = '#120a2e'
const MOUTH = '#7a2a3a'
const MICROPHONE = '#3a3050'
const MICROPHONE_GRILLE = '#9a92c0'

type Box = [number, number, number, number]

const ARMS_WITH_THE_MICROPHONE: Box[] = [
  [2, 20, 4, 12],
  [26, 16, 4, 12],
]
const ARMS_AT_THE_TROPHY: Box[] = [
  [2, 20, 4, 13],
  [26, 20, 4, 13],
]

/** Where the rim of the trophy is while the host holds it. */
export const HELD_TROPHY = { x: 16, y: 18 }

/** The hands of the host around the base of the trophy, in front of it. */
export const HANDS_AT_THE_TROPHY = layer('host-hands', SKIN, [
  [3, 32, 8, 4],
  [21, 32, 8, 4],
])

function layer(testId: string, fill: string, rectangles: Box[]) {
  const runs: Run[] = rectangles.map(([x, y, width, height]) => ({ x, y, width, height, fill }))
  return { testId, runs }
}

/** The host, with the microphone up or, to hold the trophy, with both hands in front of him. */
export function hostFigure(withTrophy = false): DrawnLayer[] {
  return [
    layer('host-hair', HAIR, [[8, 0, 16, 8]]),
    layer('host-head', SKIN, [[8, 8, 16, 12]]),
    layer('host-face', EYES, [
      [12, 10, 2, 4],
      [18, 10, 2, 4],
    ]),
    layer('host-mouth', MOUTH, [[12, 16, 8, 2]]),
    layer('host-legs', TROUSERS, [
      [8, 34, 6, 8],
      [18, 34, 6, 8],
    ]),
    layer('host-shoes', SHOES, [
      [8, 42, 6, 2],
      [18, 42, 6, 2],
    ]),
    layer('host-suit', SUIT, [
      [6, 20, 20, 14],
      ...(withTrophy ? ARMS_AT_THE_TROPHY : ARMS_WITH_THE_MICROPHONE),
    ]),
    layer('host-suit-edge', SUIT_EDGE, [
      [6, 20, 2, 14],
      [24, 20, 2, 14],
    ]),
    layer('host-shirt', SHIRT, [[14, 24, 4, 10]]),
    layer('host-bow-tie', BOW_TIE, [
      [14, 20, 4, 2],
      [12, 22, 8, 2],
    ]),
    ...(withTrophy
      ? []
      : [
          layer('host-hands', SKIN, [
            [2, 32, 4, 2],
            [26, 12, 4, 4],
          ]),
          layer('host-microphone', MICROPHONE, [[26, 6, 4, 6]]),
          layer('host-microphone-grille', MICROPHONE_GRILLE, [[26, 4, 4, 2]]),
        ]),
  ]
}
