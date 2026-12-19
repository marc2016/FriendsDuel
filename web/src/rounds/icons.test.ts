import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

// Rules for the game icons under rounds/<id>/icon.svg, see docs/rundentypen.md.
const ICONS = import.meta.glob<string>('./*/icon.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('game icons', () => {
  it('exist for every registered round type', () => {
    const missing = Object.keys(ROUND_TYPE_BLOCKS).filter((id) => !ICONS[`./${id}/icon.svg`])

    expect(missing).toEqual([])
  })

  it('are 16 × 16 pixels of whole squares and nothing else', () => {
    for (const [file, source] of Object.entries(ICONS)) {
      expect(source, file).toContain('viewBox="0 0 16 16"')
      expect(source, file).toContain('shape-rendering="crispEdges"')
      const elements = [...source.matchAll(/<(\w+)[\s>]/g)].map(([, name]) => name)
      expect(new Set(elements), file).toEqual(new Set(['svg', 'rect']))
      for (const [rect] of source.matchAll(/<rect[^>]*>/g)) {
        expect(rect, file).toMatch(/x="(1[0-5]|\d)" y="(1[0-5]|\d)" width="1" height="1"/)
      }
    }
  })
})
