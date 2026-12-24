import ridesFile from '../../../../../server/src/test/resources/racing/rides.json?raw'
import serverTracks from '../../../../../server/src/main/resources/racing/tracks.json?raw'
import type { TrackId } from '@/generated/messages'
import { pushedApart, step, type Car, type Drive } from './car'
import { roadOf } from './road'
import tracks from './tracks.json?raw'

type Ride = {
  name: string
  track: TrackId
  progress: number
  beside: number
  parts: (Drive & { ticks: number })[]
  end: Car
}

const rides = JSON.parse(ridesFile) as Ride[]

function standing(x: number, y: number): Car {
  return { x, y, heading: 0, speed: 0, turn: 0, progress: 0 }
}

describe('the driving of the cars', () => {
  it('uses the same tracks as the server', () => {
    expect(tracks).toBe(serverTracks)
  })

  it.each(rides)('drives as the server does: $name', ({ track, progress, beside, parts, end }) => {
    const road = roadOf(track)
    let car: Car = {
      ...road.beside(progress, beside),
      heading: road.headingAt(progress),
      speed: 0,
      turn: 0,
      progress,
    }
    for (const { ticks, ...drive } of parts) {
      for (let tick = 0; tick < ticks; tick += 1) {
        car = step(car, drive, road)
      }
    }

    for (const part of ['x', 'y', 'heading', 'speed', 'turn', 'progress'] as const) {
      expect(car[part]).toBeCloseTo(end[part], 6)
    }
  })

  it('pushes cars that touch apart and leaves the others alone', () => {
    const cars = pushedApart([standing(100, 100), standing(110, 100), standing(200, 100)])

    expect(cars.map(({ x }) => x)).toEqual([98, 112, 200])
  })
})
