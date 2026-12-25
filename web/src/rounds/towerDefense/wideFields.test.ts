import { WIDEST_PLACE, wideFields } from './wideFields'

describe('the fields of the tower defense in full screen', () => {
  it('fill the width with wider places at the full height', () => {
    const { spread, own, side } = wideFields(15, { width: 1400, height: 500 })

    expect(spread).toBeGreaterThan(1.4)
    expect(own.height).toBe(500)
    expect(own.width + side + 8).toBeCloseTo(1400)
  })

  it('does not make the places of a narrow field too wide', () => {
    const { spread, own } = wideFields(7, { width: 1800, height: 500 })

    expect(spread).toBe(WIDEST_PLACE)
    expect(own).toEqual({ width: 500, height: 500 })
  })

  it('gets smaller with square places where there is more height than width', () => {
    const { spread, own, side } = wideFields(15, { width: 780, height: 800 })

    expect(spread).toBe(1)
    expect(own.width / own.height).toBeCloseTo(15 / 14)
    expect(own.width + side + 8).toBeCloseTo(780)
  })
})
