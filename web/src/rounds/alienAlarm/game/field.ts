import type { AlienKind, Section, SeenAlien, SeenDefender } from '@/generated/messages'
import { bodyHeight } from '@/looks/alienAlarm/alienArt'
import { spreadOut } from '@/rounds/moving/spread'

// The same field as on the server, see AlienAlarmRules.java, EdgePlace.java and Defender.java.
export const FIELD = { width: 480, height: 360 }
export const EDGE = 2 * (FIELD.width + FIELD.height)
export const MIDDLE = { x: 240, y: 184 }
export const LASER_REACH = 160
export const LASER_HEIGHT = 17

const RADIUS: Record<AlienKind, number> = {
  KRABBLER: 11,
  GLIBBER: 13,
  FLITZER: 14,
  BROCKEN: 18,
  GEIST: 12,
  KOENIGIN: 17,
  TROPFEN: 9,
}

/** Who aims with the stick is helped this many degrees to the next alien. */
const HELP = 10
const EDGE_STEP = 4

export type Point = { x: number; y: number }
export type LaserEnd = Point & { hit?: number }

/** A place on the edge, counted clockwise from the upper left corner. */
export function edgePlace(edge: number): Point {
  const { width, height } = FIELD
  const along = ((edge % EDGE) + EDGE) % EDGE
  if (along < width) {
    return { x: along, y: 0 }
  }
  if (along < width + height) {
    return { x: width, y: along - width }
  }
  if (along < 2 * width + height) {
    return { x: 2 * width + height - along, y: height }
  }
  return { x: 0, y: EDGE - along }
}

/** The place in the section that lies nearest to the point. */
export function nearestEdge({ x, y }: Point, { from, to }: Section) {
  let nearest = from
  let shortest = Infinity
  for (let edge = from; edge < to; edge += EDGE_STEP) {
    const place = edgePlace(edge)
    const far = Math.hypot(place.x - x, place.y - y)
    if (far < shortest) {
      shortest = far
      nearest = edge
    }
  }
  return nearest % EDGE
}

/** Half the size of the station with some room around it. */
const STATION = { halfWidth: 96, halfHeight: 76 }

/** Where the middle of a name at the edge goes: inside the spread field, and never across the station. */
export function sideNamePlace(edge: Point, width: number, spread = 1): Point {
  const halfWidth = width / 2 + 12
  const x = Math.min(
    spreadOut(FIELD.width, spread, FIELD) - halfWidth,
    Math.max(spreadOut(0, spread, FIELD) + halfWidth, spreadOut(edge.x, spread, FIELD)),
  )
  const y = Math.min(FIELD.height - 18, Math.max(18, edge.y))
  const covers =
    Math.abs(x - MIDDLE.x) < width / 2 + STATION.halfWidth * spread &&
    Math.abs(y - MIDDLE.y) < STATION.halfHeight
  return { x, y: covers ? MIDDLE.y - STATION.halfHeight : y }
}

type Place = Pick<SeenDefender, 'x' | 'y'>

function bodyOf({ x, y, kind }: SeenAlien): Point {
  return { x, y: y - bodyHeight(RADIUS[kind]) }
}

/** From the laser of the defender to the point, in degrees clockwise from the right. */
export function angleTo({ x, y }: Place, point: Point) {
  return degrees(Math.atan2(point.y - (y - LASER_HEIGHT), point.x - x))
}

function degrees(radians: number) {
  return (Math.round((radians * 180) / Math.PI) + 360) % 360
}

/** Where the laser ends: at the first alien in its way or at the end of its reach. */
export function laserEnd(defender: Place, angle: number, aliens: SeenAlien[]): LaserEnd {
  const from = { x: defender.x, y: defender.y - LASER_HEIGHT }
  const way = { x: Math.cos((angle * Math.PI) / 180), y: Math.sin((angle * Math.PI) / 180) }
  let end = LASER_REACH
  let hit: number | undefined
  for (const alien of aliens) {
    const body = bodyOf(alien)
    const by = { x: body.x - from.x, y: body.y - from.y }
    const along = by.x * way.x + by.y * way.y
    const beside = Math.abs(by.x * way.y - by.y * way.x)
    if (along >= 0 && along < end && beside <= RADIUS[alien.kind]) {
      end = along
      hit = alien.id
    }
  }
  return { x: from.x + way.x * end, y: from.y + way.y * end, hit }
}

/** The angle, turned to an alien that lies almost there already. */
export function helpedAngle(defender: Place, angle: number, aliens: SeenAlien[]) {
  let best = angle
  let least = HELP
  for (const alien of aliens.filter(({ hidden }) => !hidden)) {
    const body = bodyOf(alien)
    const far = Math.hypot(body.x - defender.x, body.y - defender.y + LASER_HEIGHT)
    const to = angleTo(defender, body)
    const off = Math.abs(((to - angle + 540) % 360) - 180)
    if (far <= LASER_REACH && off < least) {
      least = off
      best = to
    }
  }
  return best
}
