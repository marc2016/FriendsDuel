import { describe, expect, it } from 'vitest'
import {
  DOOR_X,
  activeFlash,
  limousineDoorOpen,
  limousineDriving,
  limousineX,
  starRising,
  starX,
} from './choreography'

describe('the choreography of the red carpet', () => {
  it('lets the limousine drive in from the left, stop with the door open and drive off to the right', () => {
    expect(limousineX(0)).toBe(-170)
    expect(limousineX(1_100)).toBe(10)
    expect(limousineDriving(1_400)).toBe(false)
    expect(limousineDoorOpen(1_400)).toBe(true)
    expect(limousineDoorOpen(1_800)).toBe(false)
    expect(limousineX(2_700)).toBe(420)
  })

  it('lets the star step out of the car, walk the carpet to the door and moves smoothly in between', () => {
    expect(starRising(1_100)).toBe(18)
    expect(starRising(1_500)).toBe(0)
    expect(starX(1_500)).toBe(98)
    expect(starX(3_400)).toBe(DOOR_X)
    expect(Number.isInteger(starX(2_000))).toBe(false)
  })

  it('lets the photographer nearest to the star take the pictures', () => {
    expect(activeFlash({ part: 'arrival', index: 0, at: 1_760 })).toEqual({ by: 0, since: 10 })
    expect(activeFlash({ part: 'arrival', index: 0, at: 3_300 })?.by).toBe(3)
    expect(activeFlash({ part: 'closing', at: 1_000 })).toBeUndefined()
  })
})
