import { MOST_SPREAD, drawnTogether, spreadIn, spreadOut } from './spread'

const FIELD = { width: 480, height: 360 }

describe('a field spread over a wide screen', () => {
  it('is as wide as the picture, up to a limit', () => {
    expect(spreadIn({ width: 960, height: 480 }, FIELD)).toBe(1.5)
    expect(spreadIn({ width: 3000, height: 480 }, FIELD)).toBe(MOST_SPREAD)
  })

  it('keeps its shape in a picture that is not wider, and before the picture has a size', () => {
    expect(spreadIn({ width: 480, height: 360 }, FIELD)).toBe(1)
    expect(spreadIn({ width: 300, height: 500 }, FIELD)).toBe(1)
    expect(spreadIn({ width: 0, height: 0 }, FIELD)).toBe(1)
  })

  it('moves the places apart from the middle, and back again', () => {
    expect([0, 240, 480].map((x) => spreadOut(x, 1.5, FIELD))).toEqual([-120, 240, 600])
    expect([-120, 240, 600].map((x) => drawnTogether(x, 1.5, FIELD))).toEqual([0, 240, 480])
  })
})
