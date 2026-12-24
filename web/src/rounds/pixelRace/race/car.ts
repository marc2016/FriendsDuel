import type { Road } from './road'
import { HALF_ROAD } from './road'

export const FIELD = { width: 480, height: 360 }
export const TICK_MILLIS = 50

// The same values as in Car.java.
const SECONDS = TICK_MILLIS / 1000
const TOP_SPEED = 78
const RADIUS = 7
const TURBO = 1.5
const BESIDE_THE_ROAD = 0.45
const SLIPPING = 0.7
const SPEEDING_UP = 90
const SLOWING_DOWN = 200
const FULL_TURN = 2.9
const TURN_CHANGE = 1
const KERB = 3
const EDGE = 8
const FULL_TURN_SPEED = 30

export type Car = {
  x: number
  y: number
  heading: number
  speed: number
  turn: number
  progress: number
}

export type Drive = { steer: number; turbo: boolean; slips: boolean; spins: boolean }

function clamp(value: number, least: number, most: number) {
  return Math.min(most, Math.max(least, value))
}

/** One tick of a car, computed the same as on the server. */
export function step(car: Car, { steer, turbo, slips, spins }: Drive, road: Road): Car {
  const wantedTurn = slips || spins ? 0 : steer * FULL_TURN
  const turn = car.turn + clamp(wantedTurn - car.turn, -TURN_CHANGE, TURN_CHANGE)
  const heading = car.heading + turn * SECONDS * Math.min(1, car.speed / FULL_TURN_SPEED)
  const beside = road.nearest(car.x, car.y, car.progress).distance > HALF_ROAD + KERB
  const top = spins
    ? 0
    : TOP_SPEED * (turbo ? TURBO : 1) * (slips ? SLIPPING : 1) * (beside ? BESIDE_THE_ROAD : 1)
  const speed = car.speed + clamp(top - car.speed, -SLOWING_DOWN * SECONDS, SPEEDING_UP * SECONDS)
  const x = clamp(car.x + Math.cos(heading) * speed * SECONDS, EDGE, FIELD.width - EDGE)
  const y = clamp(car.y + Math.sin(heading) * speed * SECONDS, EDGE, FIELD.height - EDGE)
  return { x, y, heading, speed, turn, progress: road.nearest(x, y, car.progress).progress }
}

/** Cars that touch push each other apart, each one half of the way. */
export function pushedApart<Pushed extends Car>(cars: Pushed[]): Pushed[] {
  const pushed = [...cars]
  for (let one = 0; one < pushed.length; one += 1) {
    for (let two = one + 1; two < pushed.length; two += 1) {
      const first = pushed[one]
      const second = pushed[two]
      const byX = second.x - first.x
      const byY = second.y - first.y
      const distance = Math.sqrt(byX * byX + byY * byY)
      if (distance < 2 * RADIUS) {
        const half = (2 * RADIUS - distance) / 2
        const partX = distance === 0 ? 1 : byX / distance
        const partY = distance === 0 ? 0 : byY / distance
        pushed[one] = { ...first, x: first.x - partX * half, y: first.y - partY * half }
        pushed[two] = { ...second, x: second.x + partX * half, y: second.y + partY * half }
      }
    }
  }
  return pushed
}
