import type { TrackId } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { GROUNDS, PIXEL_RACE_PALETTE as P, TRUNK, WATER } from './palette'

/** What the drawing has to know about a place: how far the road is and where along it. */
export type AroundRoad = (x: number, y: number) => { along: number; distance: number }

const SIZE = 2
const TILE = 20
const HALF_ROAD = 24
const KERB = 4
const ROOM_FOR_A_BUSH = HALF_ROAD + 20

/** The road needs the distance of every pixel, so this is drawn once into a texture. */
export function drawTrack(
  paint: Paint,
  track: TrackId,
  { width, height }: { width: number; height: number },
  around: AroundRoad,
  lap: number,
) {
  const ground = GROUNDS[track]
  for (let y = 0; y < height; y += TILE) {
    for (let x = 0; x < width; x += TILE) {
      paint(x, y, TILE, TILE, (x + y) % (2 * TILE) === 0 ? ground.plain : ground.other)
    }
  }
  drawPlants(paint, track, { width, height }, around)
  for (let y = 0; y < height; y += SIZE) {
    for (let x = 0; x < width; x += SIZE) {
      const { along, distance } = around(x + SIZE / 2, y + SIZE / 2)
      if (distance < HALF_ROAD + KERB + 3) {
        paint(x, y, SIZE, SIZE, colourOfRoad(x, y, along, distance, lap) ?? ground.edge)
      }
    }
  }
}

function colourOfRoad(x: number, y: number, along: number, distance: number, lap: number) {
  if (distance >= HALF_ROAD + KERB) {
    return undefined
  }
  if (distance >= HALF_ROAD) {
    return Math.floor(along) % 2 === 0 ? P.kerb : P.kerbLight
  }
  if (along < 0.5 || along > lap - 0.5) {
    const across = Math.floor(distance / 4)
    const deep = along < 0.5 ? 0 : 1
    return (across + deep) % 2 === 0 ? P.white : P.ink
  }
  if (distance < 1.2 && along % 4 < 1.6) {
    return P.roadLine
  }
  return x % 12 === 0 && y % 12 === 0 ? P.roadDot : P.road
}

type Spot = { x: number; y: number }

function drawPlants(
  paint: Paint,
  track: TrackId,
  size: { width: number; height: number },
  around: AroundRoad,
) {
  const { lake, plants } = plantsBeside(size, around)
  if (lake) {
    drawLake(paint, lake.x, lake.y, lake.radius)
  }
  plants.forEach(({ x, y }) => drawPlant(paint, track, x, y))
}

/** Bushes, trees or cacti on a loose grid, wherever the road leaves room, and one lake. */
export function plantsBeside(
  { width, height }: { width: number; height: number },
  around: AroundRoad,
) {
  let lakeAt: { x: number; y: number; distance: number } = { x: 0, y: 0, distance: 0 }
  for (let y = 40; y < height - 40; y += 8) {
    for (let x = 40; x < width - 40; x += 8) {
      const { distance } = around(x, y)
      if (distance > lakeAt.distance) {
        lakeAt = { x, y, distance }
      }
    }
  }
  const lake = Math.min(26, lakeAt.distance - HALF_ROAD - KERB - 6)
  const plants: Spot[] = []
  let number = 0
  for (let y = 10; y < height; y += 34) {
    for (let x = 12; x < width; x += 38) {
      number += 1
      const left = x + ((number * 7) % 13)
      const top = y + ((number * 5) % 11)
      const fromLake = Math.hypot(left - lakeAt.x, top - lakeAt.y)
      if (around(left, top).distance > ROOM_FOR_A_BUSH && fromLake > lake + 16) {
        plants.push({ x: left, y: top })
      }
    }
  }
  return { lake: lake > 8 ? { x: lakeAt.x, y: lakeAt.y, radius: lake } : null, plants }
}

function drawLake(paint: Paint, x: number, y: number, radius: number) {
  for (let row = -radius; row < radius; row += 2) {
    const half = Math.round((Math.sqrt(radius * radius - row * row) * 1.1) / 2) * 2
    paint(x - half, y + row, half * 2, 2, WATER.deep)
  }
  paint(x - radius / 2, y - radius / 2, 10, 2, WATER.shine)
  paint(x, y + 2, 8, 2, WATER.shine)
}

function drawPlant(paint: Paint, track: TrackId, x: number, y: number) {
  const { bush, bushLight } = GROUNDS[track]
  if (track === 'WUESTE') {
    paint(x - 4, y - 12, 8, 22, P.ink)
    paint(x - 10, y - 6, 20, 8, P.ink)
    paint(x - 2, y - 10, 4, 18, bush)
    paint(x - 8, y - 4, 16, 4, bush)
    paint(x - 2, y - 10, 2, 16, bushLight)
    return
  }
  paint(x - 2, y + 8, 4, 6, TRUNK)
  paint(x - 10, y - 10, 20, 18, P.ink)
  paint(x - 8, y - 8, 16, 14, bush)
  paint(x - 8, y - 8, 16, 6, bushLight)
}
