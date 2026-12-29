import type { TrackId } from '@/generated/messages'
import tracks from './tracks.json'

export type Point = { x: number; y: number }
type Place = { progress: number; distance: number }

export const HALF_ROAD = 24
const NEAR = 4
const BOXES_BESIDE = [-15, 0, 15]

function clamp(value: number, least: number, most: number) {
  return Math.min(most, Math.max(least, value))
}

/**
 * A closed track as the middle line of its road. It computes the same as the server (Road.java):
 * progress is counted in points of the line and goes on over the laps.
 */
export class Road {
  constructor(
    private readonly points: number[][],
    private readonly boxes: number[] = [],
  ) {}

  get lap() {
    return this.points.length
  }

  /** The middle line, for drawing it. */
  get line() {
    return this.points
  }

  private point(index: number): Point {
    const [x, y] = this.points[((index % this.lap) + this.lap) % this.lap]
    return { x, y }
  }

  at(progress: number): Point {
    const index = Math.floor(progress)
    const part = progress - index
    const from = this.point(index)
    const to = this.point(index + 1)
    return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }
  }

  headingAt(progress: number) {
    const index = Math.floor(progress)
    const from = this.point(index)
    const to = this.point(index + 1)
    return Math.atan2(to.y - from.y, to.x - from.x)
  }

  beside(progress: number, distance: number): Point {
    const { x, y } = this.at(progress)
    const heading = this.headingAt(progress)
    return { x: x - Math.sin(heading) * distance, y: y + Math.cos(heading) * distance }
  }

  /** Looks only close to the last place, so that nobody jumps to another part of the track. */
  nearest(x: number, y: number, progress: number): Place {
    const around = Math.floor(progress)
    return this.nearestIn(x, y, around - NEAR, around + NEAR)
  }

  /** The nearest place of the whole track, for drawing it. */
  nearestOfAll(x: number, y: number): Place {
    return this.nearestIn(x, y, 0, this.lap - 1)
  }

  private nearestIn(x: number, y: number, first: number, last: number): Place {
    let best: Place = { progress: first, distance: Infinity }
    for (let index = first; index <= last; index += 1) {
      const from = this.point(index)
      const to = this.point(index + 1)
      const byX = to.x - from.x
      const byY = to.y - from.y
      const along = ((x - from.x) * byX + (y - from.y) * byY) / (byX * byX + byY * byY)
      const part = clamp(along, 0, 1)
      const distance = Math.hypot(x - from.x - byX * part, y - from.y - byY * part)
      if (distance < best.distance) {
        best = { progress: index + part, distance }
      }
    }
    return best
  }

  /** Three boxes side by side in every row, numbered as on the server. */
  boxSpots(): Point[] {
    return this.boxes.flatMap((part) =>
      BOXES_BESIDE.map((beside) => this.beside(part * this.lap, beside)),
    )
  }
}

const ROADS = new Map(tracks.map(({ id, points, boxes }) => [id, new Road(points, boxes)]))

export function roadOf(track: TrackId) {
  return ROADS.get(track)!
}
