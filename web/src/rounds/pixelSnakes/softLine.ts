import type { Point } from '@/rounds/pixelSnakes/glide'

/**
 * The middle line of a snake as an SVG path that takes every turn in a curve. The curve reaches at
 * most half way to the next point, so it grows evenly while the head glides away from a turn.
 */
export function softLine(line: Point[]) {
  return line
    .map((point, index) => {
      const before = line[index - 1]
      const after = line[index + 1]
      if (!before || !after) {
        return `${before ? 'L' : 'M'}${point.x} ${point.y}`
      }
      const reach = Math.min(distance(point, before), distance(point, after)) / 2
      const start = towards(point, before, reach)
      const end = towards(point, after, reach)
      return `L${start.x} ${start.y}Q${point.x} ${point.y} ${end.x} ${end.y}`
    })
    .join('')
}

/** Snakes only go along rows and columns. */
function distance(one: Point, other: Point) {
  return Math.abs(one.x - other.x) + Math.abs(one.y - other.y)
}

function towards(from: Point, to: Point, reach: number): Point {
  return {
    x: from.x + Math.sign(to.x - from.x) * reach,
    y: from.y + Math.sign(to.y - from.y) * reach,
  }
}
