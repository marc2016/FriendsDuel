import { CREST_GRID_WIDTH, CREST_STARS, crestHeight, crestLayers, crestRows } from './pixelCrest'

const layer = (part: string, shape: 'full' | 'compact' = 'full') =>
  crestLayers(shape).filter((each) => each.part === part)

const cellsOf = (rows: string[]) =>
  rows.flatMap((row, y) => [...row].flatMap((cell, x) => (cell === '.' ? [] : [[x, y]])))

describe('pixel crest', () => {
  it('lays shield, medal, banner and three stars on a 64-wide grid', () => {
    expect(crestLayers('full').map((each) => each.part)).toEqual([
      'shield',
      'medal',
      'banner',
      'star',
      'star',
      'star',
    ])
    for (const shape of ['full', 'compact'] as const) {
      for (const row of crestRows(shape)) expect(row).toHaveLength(CREST_GRID_WIDTH)
      expect(crestRows(shape)).toHaveLength(crestHeight(shape))
    }
  })

  it('leaves the banner out of the compact crest', () => {
    expect(layer('banner', 'compact')).toEqual([])
    expect(layer('star', 'compact')).toHaveLength(3)
  })

  it('stands symmetric around the middle of the grid', () => {
    const shieldRows = layer('shield')[0].rows
    for (const row of shieldRows) {
      const outline = [...row].map((cell) => (cell === '.' ? '.' : '#')).join('')
      expect(outline).toBe([...outline].reverse().join(''))
    }
  })

  it('draws big stars, the middle one bigger than the outer ones', () => {
    const widths = layer('star').map((star) => {
      const xs = cellsOf(star.rows).map(([x]) => x)
      return Math.max(...xs) - Math.min(...xs) + 1
    })
    expect(widths[1]).toBeGreaterThanOrEqual(20)
    expect(widths[0]).toBeGreaterThanOrEqual(14)
    expect(widths[2]).toBe(widths[0])
    expect(CREST_STARS[1].size).toBeGreaterThan(CREST_STARS[0].size)
  })

  it('sets every star on the rim of the shield, reaching out above it', () => {
    const shieldCells = cellsOf(layer('shield')[0].rows)
    const shield = new Set(shieldCells.map(([x, y]) => `${x},${y}`))
    const shieldTopAt = (x: number) =>
      Math.min(...shieldCells.filter(([cx]) => cx === x).map(([, y]) => y))
    for (const star of layer('star')) {
      const cells = cellsOf(star.rows)
      expect(cells.some(([x, y]) => shield.has(`${x},${y}`))).toBe(true)
      expect(cells.some(([x, y]) => y < shieldTopAt(x))).toBe(true)
    }
  })

  it('writes FRIENDSDUEL in ink on the gold banner', () => {
    const banner = layer('banner')[0].rows.join('')
    expect(banner).toContain('g')
    expect(banner.match(/i/g)!.length).toBeGreaterThan(100)
  })
})
