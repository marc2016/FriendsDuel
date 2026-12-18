// Pixel drawings of the tower defense on a 12 × 12 grid per place. Each letter is a colour
// role; the look decides the colour (looks/towerDefensePalette.ts).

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
