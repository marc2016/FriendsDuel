import { at } from './fixtures'
import { distances, gateOf, previewOf, wayFrom } from './paths'

const SMALL = 7

describe('paths', () => {
  it('runs straight down an empty field', () => {
    const way = wayFrom(SMALL, distances(SMALL, new Set()))

    expect(way).toHaveLength(14)
    expect(way?.[0]).toBe(gateOf(SMALL))
  })

  it('shows how much longer a barrier makes the way', () => {
    const blocked = new Set([2, 3, 4, 5, 6, 7].map((column) => at(column, 5, SMALL)))

    expect(previewOf(SMALL, new Set(), [], at(4, 5, SMALL)).longerBy).toBe(2)
    const preview = previewOf(SMALL, blocked, [], at(1, 5, SMALL))
    expect(preview.way).toBeNull()
  })

  it('keeps monsters from being locked in', () => {
    const blocked = new Set([at(2, 1, SMALL)])

    expect(previewOf(SMALL, blocked, [at(1, 1, SMALL)], at(1, 2, SMALL)).way).toBeNull()
  })
})
