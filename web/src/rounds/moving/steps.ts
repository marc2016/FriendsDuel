import type { Block, Point, WorldMap } from './worldMap'

// The device computes its own steps ahead of the server's answer, so every calculation here has to
// stay the same as in Walker.java; the walks in world/walks.json check both.

export const STEP_MILLIS = 50
export const FULL_SPEED = 100
/** In a costume a hider only slides along. */
export const PACE_IN_COSTUME = 0.25

const STEP = 6
const HALF_WIDTH = 7
const DEPTH = 6

export function stepFrom({ x, y }: Point, direction: Point, pace: number, map: WorldMap): Point {
  const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
  const scale = (STEP * pace) / Math.max(FULL_SPEED, length)
  const nextX = sideways(x + direction.x * scale, y, direction.x, map)
  return { x: nextX, y: upOrDown(nextX, y + direction.y * scale, direction.y, map) }
}

function sideways(wanted: number, y: number, direction: number, map: WorldMap) {
  let next = wanted
  for (const block of map.blocks) {
    if (overlaps(next, y, block)) {
      next = direction > 0 ? block.x - HALF_WIDTH : block.x + block.width + HALF_WIDTH
    }
  }
  return clamp(next, map.edge.left + HALF_WIDTH, map.width - map.edge.right - HALF_WIDTH)
}

function upOrDown(x: number, wanted: number, direction: number, map: WorldMap) {
  let next = wanted
  for (const block of map.blocks) {
    if (overlaps(x, next, block)) {
      next = direction > 0 ? block.y : block.y + block.height + DEPTH
    }
  }
  return clamp(next, map.edge.top + DEPTH, map.height - map.edge.bottom)
}

function overlaps(x: number, y: number, block: Block) {
  return (
    x + HALF_WIDTH > block.x &&
    x - HALF_WIDTH < block.x + block.width &&
    y > block.y &&
    y - DEPTH < block.y + block.height
  )
}

function clamp(value: number, least: number, most: number) {
  return Math.min(most, Math.max(least, value))
}
