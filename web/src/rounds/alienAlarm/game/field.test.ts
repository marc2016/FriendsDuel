import { alien, defender } from '../fixtures'
import { fieldPoint } from './AlarmWatch'
import { angleTo, edgePlace, helpedAngle, laserEnd, nearestEdge, sideNamePlace } from './field'

const ANNA = defender('Anna', { x: 240, y: 217 })

describe('the field of the alien alarm', () => {
  it('counts the edge clockwise from the upper left corner', () => {
    expect([0, 480, 840, 1320, 1679].map(edgePlace)).toEqual([
      { x: 0, y: 0 },
      { x: 480, y: 0 },
      { x: 480, y: 360 },
      { x: 0, y: 360 },
      { x: 0, y: 1 },
    ])
  })

  it('finds the nearest place only within the own section', () => {
    expect(nearestEdge({ x: 200, y: 20 }, { from: 0, to: 840 })).toBe(200)
    expect(nearestEdge({ x: 0, y: 340 }, { from: 0, to: 840 })).toBe(0)
  })

  it('keeps a name at the edge inside the field and off the station', () => {
    expect(sideNamePlace({ x: 480, y: 180 }, 60)).toEqual({ x: 438, y: 180 })
    expect(sideNamePlace({ x: 480, y: 180 }, 190)).toEqual({ x: 373, y: 108 })
    expect(sideNamePlace({ x: 240, y: 0 }, 190)).toEqual({ x: 240, y: 18 })
    expect(sideNamePlace({ x: 480, y: 180 }, 60, 1.5)).toEqual({ x: 558, y: 180 })
  })

  it('counts on past the corner where the edge begins', () => {
    expect(nearestEdge({ x: 100, y: 0 }, { from: 1500, to: 1900 })).toBe(100)
  })

  it('ends the laser at the first alien in its way', () => {
    const near = alien(1, { x: 300, y: 209 })
    const far = alien(2, { x: 350, y: 209 })

    const end = laserEnd(ANNA, 0, [far, near])

    expect(end.hit).toBe(1)
    expect(end.x).toBeCloseTo(300)
  })

  it('lets the laser end at its reach and miss what lies behind', () => {
    const end = laserEnd(ANNA, 0, [alien(1, { x: 200, y: 209 }), alien(2, { x: 420, y: 209 })])

    expect(end).toEqual({ x: 400, y: 200, hit: undefined })
  })

  it('aims clockwise from the right', () => {
    expect(angleTo(ANNA, { x: 340, y: 200 })).toBe(0)
    expect(angleTo(ANNA, { x: 240, y: 300 })).toBe(90)
    expect(angleTo(ANNA, { x: 240, y: 100 })).toBe(270)
  })

  it('helps the stick to an alien almost in the way, but not to one elsewhere', () => {
    const near = alien(1, { x: 340, y: 209 })

    expect(helpedAngle(ANNA, 8, [near])).toBe(0)
    expect(helpedAngle(ANNA, 352, [near])).toBe(0)
    expect(helpedAngle(ANNA, 40, [near])).toBe(40)
    expect(helpedAngle(ANNA, 8, [{ ...near, hidden: true }])).toBe(8)
  })

  it('finds the place under a finger although the field does not fill the element', () => {
    const element = { left: 10, top: 20, width: 960, height: 920 }

    expect(fieldPoint(element, 10, 120)).toEqual({ x: 0, y: 0 })
    expect(fieldPoint(element, 490, 480)).toEqual({ x: 240, y: 180 })
  })

  it('finds the place of the rules under a finger on a field that is spread over the width', () => {
    const element = { left: 0, top: 0, width: 1440, height: 720 }

    expect(fieldPoint(element, 0, 0)).toEqual({ x: 0, y: 0 })
    expect(fieldPoint(element, 1080, 360)).toEqual({ x: 360, y: 180 })
  })
})
