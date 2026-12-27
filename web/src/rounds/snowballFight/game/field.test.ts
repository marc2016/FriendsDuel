import { snowball, thrower } from '../fixtures'
import {
  GRAVITY,
  METRE,
  aimOf,
  balloonAt,
  fallenFrom,
  formedSize,
  inPicture,
  placeOf,
  placeOfWalk,
  previewOf,
  stoppedAt,
  turnedAt,
  wholePicture,
} from './field'

const HERE = thrower('Anna').walk

describe('a flight', () => {
  it('is a parabola: evenly along the field, falling faster and faster', () => {
    const ball = snowball(1)
    const places = [0, 500, 1000].map((after) => placeOf(ball, ball.thrownAt + after))

    expect(places.map(({ x }) => x)).toEqual([5, 10, 15])
    expect(places[1].height).toBeCloseTo(1.6 + 2.5 - GRAVITY / 8)
    expect(places[2].height).toBeCloseTo(1.6 + 5 - GRAVITY / 2)
  })

  it('keeps its true shape in the picture', () => {
    const from = inPicture({ x: 3, z: 4, height: 0 })
    expect(inPicture({ x: 4, z: 4, height: 1 })).toEqual({ x: from.x + METRE, y: from.y - METRE })
  })

  it('drops straight down like a stone once the ball fell apart', () => {
    expect(fallenFrom(4, 500)).toBeCloseTo(4 - GRAVITY / 8)
    expect(fallenFrom(4, 2000)).toBe(0)
  })
})

describe('a walk', () => {
  it('is very slow', () => {
    const walk = turnedAt(HERE, 1000, 0)
    expect(placeOfWalk(walk, 3000)).toEqual({ x: 6, z: 5.5, height: 0 })
    expect(stoppedAt(walk, 3000)).toMatchObject({ x: 6, speedX: 0, since: 3000 })
  })

  it('ends in front of the own wall and at the edges', () => {
    expect(placeOfWalk(turnedAt(HERE, 0, 0), 60_000).x).toBe(8.2)
    expect(placeOfWalk(turnedAt(HERE, 0, 90), 60_000).z).toBeCloseTo(10.4)
    const right = { ...HERE, x: 19, leftSide: false }
    expect(placeOfWalk(turnedAt(right, 0, 180), 60_000).x).toBeCloseTo(15.8)
  })
})

describe('an aim', () => {
  it('goes the opposite way of the pull, harder the farther it is pulled', () => {
    expect(aimOf({ x: -65, y: 0 }, true)).toEqual({ aside: 0, power: 500 })
    expect(aimOf({ x: 300, y: 0 }, false)).toEqual({ aside: 0, power: 1000 })
    expect(aimOf({ x: -60, y: -30 }, true).aside).toBeGreaterThan(0)
  })

  it('never goes backwards', () => {
    expect(aimOf({ x: 60, y: -10 }, true).aside).toBe(750)
  })

  it('shows the first part of the way towards the other team', () => {
    const from = placeOfWalk(HERE, 0)
    const dots = previewOf(from, { aside: 0, power: 500 }, 500, true)
    expect(dots[0].height).toBeGreaterThan(1.6)
    expect(dots[8].x).toBeGreaterThan(dots[0].x)
    expect(dots.every(({ z }) => z === 5.5)).toBe(true)
  })
})

it('lets a ball grow by one size every 0.6 seconds up to 5', () => {
  expect([500, 600, 1900, 9000].map((time) => formedSize(0, time))).toEqual([0, 1, 3, 5])
})

it('lets a balloon rise until it is caught or gone', () => {
  const balloon = { id: 0, x: 12, z: 5, start: 1000, caught: false }
  expect(balloonAt(balloon, 5500)).toEqual({ x: 12, z: 5, height: 3.5 })
  expect(balloonAt(balloon, 900)).toBeUndefined()
  expect(balloonAt(balloon, 10_100)).toBeUndefined()
  expect(balloonAt({ ...balloon, caught: true }, 5500)).toBeUndefined()
})

it('shows the whole picture in the middle of any room', () => {
  expect(wholePicture({ width: 960, height: 1000 })).toMatchObject({ scale: 2, left: 0, top: -115 })
})
