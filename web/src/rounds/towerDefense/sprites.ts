// Pixel drawings of the tower defense on a 12 × 12 grid per place. Each letter is a colour
// role; the look decides the colour (looks/towerDefensePalette.ts).

import { softPath } from '@/looks/softPath'

export type Run = { x: number; y: number; width: number; role: string }

export const CANNON = [
  '............',
  '..kkkkkkkk..',
  '.kGGGGGGGGk.',
  '.kGggggggdk.',
  '.kGgttttgdk.',
  '.kGgtkktgdk.',
  '.kGgtkktgdk.',
  '.kGgttttgdk.',
  '.kgggggggdk.',
  '.kddddddddk.',
  '..kbbbbbk...',
  '....kbk.....',
]

export const BARRIER = [
  '............',
  '.kkkkkkkkkk.',
  '.kLLLLLLLLk.',
  '.kEyyssyyss.',
  '.kEyssyyssk.',
  '.kEssyyssyk.',
  '.kEsyyssyyk.',
  '.kEyyssyysk.',
  '.kEyssyyssk.',
  '.kDDDDDDDDk.',
  '.kkkkkkkkkk.',
  '............',
]

export const MONSTER = [
  '.k......k.',
  'kCk....kCk',
  'kCCkkkkCCk',
  'kCLLCCCCCk',
  'kCWWCCWWCk',
  'kCWKCCWKCk',
  'kCCCCCCCCk',
  'kCWkWkWkCk',
  'kCCCCCCCDk',
  '.kDDkkDDk.',
  '.kk....kk.',
]

const runsCache = new Map<string[], Run[]>()

/** The drawing as horizontal runs of one colour role, so a sprite needs few rectangles. */
export function runsOf(sprite: string[]): Run[] {
  const cached = runsCache.get(sprite)
  if (cached) return cached
  const runs: Run[] = []
  sprite.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const role = row[x]
      let width = 1
      while (row[x + width] === role) width++
      if (role !== '.') runs.push({ x, y, width, role })
      x += width
    }
  })
  runsCache.set(sprite, runs)
  return runs
}

export type Layer = { role: string; path: string }

const layersCache = new Map<string[], Layer[]>()

/**
 * The drawing as round shapes for Trickfilm: the outline in ink fills everything, the main colour
 * all within it, and the other colours lie on top, so that no gaps show between them.
 */
export function softLayersOf(sprite: string[]): Layer[] {
  const cached = layersCache.get(sprite)
  if (cached) return cached
  const cells = [...sprite.join('')].filter((role) => role !== '.' && role !== 'k')
  const many = (role: string) => cells.filter((cell) => cell === role).length
  const [main, ...others] = [...new Set(cells)].sort((one, other) => many(other) - many(one))
  const layers = [
    { role: 'k', path: softPath(sprite, (cell) => cell !== '.') },
    { role: main, path: softPath(sprite, (cell) => cell !== '.' && cell !== 'k') },
    ...others.map((role) => ({ role, path: softPath(sprite, (cell) => cell === role) })),
  ]
  layersCache.set(sprite, layers)
  return layers
}
