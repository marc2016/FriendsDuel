import type { TrackId } from '@/generated/messages'
import { GROUNDS, PIXEL_RACE_PALETTE as P, TEAM_PLATES, carColour } from '@/looks/pixelRace/palette'
import { plantsBeside } from '@/looks/pixelRace/trackArt'
import {
  insideOf,
  inTurns,
  startField3d,
  tenth,
  wholeField,
  type Seen,
} from '@/looks/stage3d/fields'
import { FIELD } from './car'
import type { RaceGame } from './RaceGame'
import type { RaceWatch } from './RaceWatch'
import { HALF_ROAD, roadOf } from './road'

/** So much of the field is shown around the own car, as in RaceGame.ts. */
const CLOSE_HEIGHT = 170

const sceneries = new Map<TrackId, object>()

function sceneryOf(track: TrackId) {
  const known = sceneries.get(track)
  if (known) return known
  const road = roadOf(track)
  const around = (x: number, y: number) => {
    const { progress, distance } = road.nearestOfAll(x, y)
    return { along: progress, distance }
  }
  const scenery = {
    ...FIELD,
    track,
    halfRoad: HALF_ROAD,
    ground: GROUNDS[track],
    line: road.line.flat(),
    ...plantsBeside(FIELD, around),
  }
  sceneries.set(track, scenery)
  return scenery
}

/** Shows the race in the 3D show, with the same functions as `startRace` of RaceGame.ts. */
export function startRace(parent: HTMLElement, watch: RaceWatch, close: () => boolean): RaceGame {
  let middle = { x: FIELD.width / 2, y: FIELD.height / 2 }

  const look = (width: number, height: number): Seen => {
    if (!close()) return wholeField({ width, height }, FIELD)
    const zoom = Math.max(height / CLOSE_HEIGHT, width / FIELD.width)
    return [
      insideOf(middle.x, width / zoom, 0, FIELD.width),
      insideOf(middle.y, height / zoom, 0, FIELD.height),
      height / zoom,
    ]
  }

  const stop = startField3d({
    element: parent,
    game: 'pixelRace',
    scenery: () => sceneryOf(watch.track()),
    picture: ({ width, height }) => {
      watch.advance()
      const cars = watch.cars()
      const mine = watch.myNumber()
      middle = cars.find(({ number }) => number === mine) ?? middle
      const seen = look(width, height)
      const drivers = new Map(watch.drivers().map((driver) => [driver.number, driver]))
      return {
        windows: [{ seen }],
        pixel: seen[2] / height,
        cars: cars.map(({ number, x, y, heading, spin, slip, turbo, bubble }) => {
          const driver = drivers.get(number)
          return {
            number,
            x: tenth(x),
            y: tenth(y),
            heading: inTurns(heading),
            spin,
            slip: slip > 0,
            turbo: turbo > 0,
            bubble,
            mine: number === mine,
            name: number === mine ? 'Du' : (driver?.nickname ?? ''),
            colour: carColour(number),
            team: driver ? TEAM_PLATES[driver.team] : P.white,
          }
        }),
        boxes: watch.boxes().flatMap(({ x, y }) => [tenth(x), tenth(y)]),
        traps: watch.traps().map(({ id, kind, x, y }) => ({ id, kind, x, y })),
      }
    },
  })
  return { stop }
}
