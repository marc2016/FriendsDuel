import { CREST_GRID_WIDTH, crestRows } from '@/components/crest/pixelCrest'

// The FriendsDuel crest on the front of the building: the same pixel crest as the logo (issue
// #71), with a hard shadow two cells to the right and below. One character per pixel: g gold,
// h light gold, l dark gold, r red, R light red, b blue, B light blue, i ink, s shadow, '.' empty.
const SHADOW_OFFSET = 2

function withShadow(rows: string[]): string[] {
  const width = CREST_GRID_WIDTH + SHADOW_OFFSET
  return Array.from({ length: rows.length + SHADOW_OFFSET }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      const own = rows[y]?.[x]
      if (own && own !== '.') return own
      const behind = rows[y - SHADOW_OFFSET]?.[x - SHADOW_OFFSET]
      return behind && behind !== '.' ? 's' : '.'
    }).join(''),
  )
}

export const CREST_ROWS = withShadow(crestRows('full'))

export const CREST_COLOURS: Record<string, string> = {
  g: '#ffd23f',
  h: '#fff3a8',
  l: '#c48a12',
  r: '#ff3b4f',
  R: '#ff8a96',
  b: '#2fa8ff',
  B: '#9ad8ff',
  i: '#0b0716',
  s: '#1a0f2b',
}
