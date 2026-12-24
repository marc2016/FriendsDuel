import { sock } from '../fixtures'
import { closeUp, fliesAt, isOver, placeOf, wholeYard } from './yard'

describe('the flight of a sock', () => {
  // The same flight as in SockHuntRoundTypeTest, because both sides must work it out alike.
  const flight = sock(0, {
    distance: 'NEAR',
    start: 1000,
    millis: 4000,
    leftwards: true,
    y: 200,
    swing: 10,
  })

  it('crosses the yard and swings as on the server', () => {
    expect(placeOf(flight, 1000).x).toBe(520)
    expect(placeOf(flight, 3000).x).toBe(240)
    expect(placeOf(flight, 5000).x).toBe(-40)
    expect(placeOf(flight, 2000).y).toBeCloseTo(210)
    expect(fliesAt(flight, 999)).toBe(false)
    expect(fliesAt(flight, 5001)).toBe(false)
  })

  it('knows whether a crosshair is over it', () => {
    expect(isOver(flight, 3000, { x: 266, y: 200 })).toBe(true)
    expect(isOver(flight, 3000, { x: 268, y: 200 })).toBe(false)
  })
})

describe('the part of the yard that is shown', () => {
  it('is the whole yard in the middle of a large picture', () => {
    expect(wholeYard({ width: 1200, height: 720 })).toEqual({ left: -60, top: 0, scale: 2 })
  })

  it('is a close-up around the crosshair that stays inside the yard', () => {
    const size = { width: 520, height: 390 }
    expect(closeUp(size, { x: 240, y: 180 })).toEqual({ left: 110, top: 82.5, scale: 2 })
    expect(closeUp(size, { x: 0, y: 360 })).toEqual({ left: 0, top: 165, scale: 2 })
  })
})
