import { spreadOnLine } from './figureLineLayout'

const gapsOf = (places: number[]) => {
  const sorted = [...places].sort((one, other) => one - other)
  return sorted.slice(1).map((place, index) => place - sorted[index])
}

describe('spreadOnLine', () => {
  it('keeps the figures in the order of their numbers, with the right number between them', () => {
    const { answerAt, places } = spreadOnLine(57, [60, 52, 70])

    expect(places[1]).toBeLessThan(answerAt)
    expect(answerAt).toBeLessThan(places[0])
    expect(places[0]).toBeLessThan(places[2])
  })

  it.each([
    ['close together', [100, 101, 102, 103, 104, 5000]],
    ['all the same', Array.from({ length: 12 }, () => 100)],
    ['twelve spread out', Array.from({ length: 12 }, (_, index) => index * 90)],
  ])('keeps every figure on the line and none on another one: %s', (_, estimates) => {
    const { places, width } = spreadOnLine(1000, estimates)

    for (const gap of gapsOf(places)) {
      expect(gap).toBeGreaterThanOrEqual(width - 1e-9)
    }
    expect(Math.min(...places)).toBeGreaterThanOrEqual(width / 2 - 1e-9)
    expect(Math.max(...places)).toBeLessThanOrEqual(1 - width / 2 + 1e-9)
  })

  it('puts the right number in the middle when nobody estimated', () => {
    expect(spreadOnLine(57, []).answerAt).toBe(0.5)
  })
})
