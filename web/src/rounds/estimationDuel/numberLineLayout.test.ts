import { fitsOnTheWall, isLogarithmic, placeOnAxis } from './numberLineLayout'

describe('placeOnAxis', () => {
  it('places numbers linearly between the margins when they span less than a factor of 100', () => {
    const placed = placeOnAxis([800, 2500, 3000], (value) => value)

    expect(isLogarithmic([800, 2500, 3000])).toBe(false)
    expect(placed.map(({ item, at }) => [item, Number(at.toFixed(3))])).toEqual([
      [800, 0.06],
      [2500, 0.74],
      [3000, 0.94],
    ])
  })

  it('places numbers logarithmically when the largest is more than 100 times the smallest', () => {
    const values = [10, 1_000, 100_000]
    const placed = placeOnAxis(values, (value) => value)

    expect(isLogarithmic(values)).toBe(true)
    expect(placed[1].at).toBeGreaterThan(0.45)
    expect(placed[1].at).toBeLessThan(0.55)
  })

  it('counts 0 at the left end without breaking the logarithm', () => {
    const placed = placeOnAxis([0, 5, 100_000], (value) => value)

    expect(placed[0].at).toBeCloseTo(0.06)
    expect(placed.every(({ at }) => Number.isFinite(at))).toBe(true)
  })

  it('puts a single number or equal numbers in the middle', () => {
    expect(placeOnAxis([7, 7], (value) => value).map(({ at }) => at)).toEqual([0.5, 0.5])
  })

  it('moves marks that would stand close together to separate lanes', () => {
    const placed = placeOnAxis([2400, 2450, 2500, 5000], (value) => value)

    expect(placed.map(({ item, lane }) => [item, lane])).toEqual([
      [2400, 0],
      [2450, 1],
      [2500, 2],
      [5000, 0],
    ])
  })

  it('never uses more than 4 lanes', () => {
    const placed = placeOnAxis([1000, 1001, 1002, 1003, 1004, 1005, 5000], (value) => value)

    expect(Math.max(...placed.map(({ lane }) => lane))).toBe(3)
  })

  it('places nothing when there are no numbers', () => {
    expect(placeOnAxis([], (value: number) => value)).toEqual([])
  })

  it('does not count only zeros or negative numbers as logarithmic', () => {
    expect(isLogarithmic([0, 0])).toBe(false)
    expect(isLogarithmic([-5, 0])).toBe(false)
  })
})

describe('fitsOnTheWall', () => {
  it('holds for estimates that stand apart in two lanes', () => {
    expect(fitsOnTheWall([90, 150, 220, 290, 360, 430, 570])).toBe(true)
  })

  it('does not hold for many estimates close to each other', () => {
    expect(fitsOnTheWall([14_125, 150, 220, 290, 360, 430, 500])).toBe(false)
  })
})
