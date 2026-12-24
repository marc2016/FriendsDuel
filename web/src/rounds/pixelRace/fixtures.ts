import type { PixelRaceView, RacePicture, SeenCar } from '@/generated/messages'
import { roadOf } from './race/road'

/** A car in the middle of the road of the Waldsee at full speed. */
export function carAt(number: number, progress: number, changes: Partial<SeenCar> = {}): SeenCar {
  const road = roadOf('WALDSEE')
  return {
    number,
    ...road.at(progress),
    heading: road.headingAt(progress),
    speed: 78,
    turn: 0,
    progress,
    steer: 0,
    steeredFor: 0,
    margin: 0,
    turbo: 0,
    slip: 0,
    spin: 0,
    bubble: false,
    extra: null,
    place: number + 1,
    finished: false,
    ...changes,
  }
}

export function racePicture(changes: Partial<RacePicture> = {}): RacePicture {
  return {
    time: 10_000,
    tick: 100,
    cars: [carAt(0, 60), carAt(1, 50), carAt(2, 40)],
    traps: [],
    boxesGone: [],
    ...changes,
  }
}

/** Anna leads for the red team, before Carla of the blue team and Ben of the red one. */
export function pixelRaceView(changes: Partial<PixelRaceView> = {}): PixelRaceView {
  return {
    phase: 'racing',
    laps: 3,
    track: 'WALDSEE',
    me: null,
    drivers: [
      { number: 0, nickname: 'Anna', team: 'RED' },
      { number: 1, nickname: 'Carla', team: 'BLUE' },
      { number: 2, nickname: 'Ben', team: 'RED' },
    ],
    picture: racePicture(),
    points: {},
    ...changes,
  }
}
