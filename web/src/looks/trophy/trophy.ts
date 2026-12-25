import type { Run } from '@/avatar/pixel/pixelFigure'
import type { Team } from '@/generated/messages'

/** Whose colour the base of the trophy has; after a tie it has both. */
export type TrophyFor = Team | 'BOTH'

// The trophy is drawn on the pixels of the figures, around the column x = 0 and from its rim at
// y = 0 down to its base.
export const TROPHY_LEFT = -11
export const TROPHY_TOP = -1
export const TROPHY_WIDTH = 22
export const TROPHY_HEIGHT = 20

const GOLD = 'var(--gold)'
const SHINE = '#fff0a8'
const SHADE = '#c58c1e'
const STAR = '#ffffff'
const OUTLINE = 'var(--figure-outline)'
const TEAM_FILLS: Record<Team, string> = { RED: 'var(--team-red)', BLUE: 'var(--team-blue)' }

const HANDLE = [
  [7, 3],
  [8, 3],
  [9, 3],
  [9, 4],
  [9, 5],
  [9, 6],
  [9, 7],
  [8, 7],
  [7, 8],
]

export function baseFills(of: TrophyFor): [string, string] {
  return of === 'BOTH' ? [TEAM_FILLS.RED, TEAM_FILLS.BLUE] : [TEAM_FILLS[of], TEAM_FILLS[of]]
}

// Every rectangle covers the ones before it.
function parts(of: TrophyFor): Run[] {
  const box = (x: number, y: number, width: number, height: number, fill: string): Run => ({
    x,
    y,
    width,
    height,
    fill,
  })
  const row = (y: number, half: number, fill: string, height = 1) =>
    box(-half, y, 2 * half, height, fill)
  const [left, right] = baseFills(of)
  return [
    ...HANDLE.flatMap(([x, y]) => [box(x, y, 1, 1, SHADE), box(-1 - x, y, 1, 1, GOLD)]),
    row(0, 8, SHINE),
    row(1, 8, GOLD),
    row(2, 7, GOLD, 7),
    row(9, 6, GOLD),
    row(10, 4, GOLD),
    box(4, 1, 4, 1, SHADE),
    box(4, 2, 3, 7, SHADE),
    box(4, 9, 2, 1, SHADE),
    box(-6, 1, 1, 8, SHINE),
    row(11, 1, SHADE),
    row(12, 1, GOLD),
    row(13, 3, GOLD),
    row(14, 4, SHADE),
    box(-6, 15, 6, 3, left),
    box(0, 15, 6, 3, right),
    row(3, 1, STAR, 2),
    row(5, 4, STAR),
    row(6, 3, STAR),
    row(7, 2, STAR),
    box(-3, 8, 2, 1, STAR),
    box(1, 8, 2, 1, STAR),
  ]
}

/** The trophy in square pixels, with an outline of one pixel all around. */
export function pixelTrophy(of: TrophyFor): Run[] {
  const drawn = parts(of)
  return [
    ...drawn.map(({ x, y, width, height }) => ({
      x: x - 1,
      y: y - 1,
      width: width + 2,
      height: height + 2,
      fill: OUTLINE,
    })),
    ...drawn,
  ]
}

/** Small stars that flash beside the trophy. */
export const SPARKLES: Run[][] = [
  [-13, 2],
  [12, 5],
  [-14, 11],
].map(([x, y]) => [
  { x: x - 1, y, width: 3, height: 1, fill: SHINE },
  { x, y: y - 1, width: 1, height: 3, fill: SHINE },
])
