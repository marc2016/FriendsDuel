import { STEP_MILLIS, stepFrom } from './steps'
import type { Point, WorldMap } from './worldMap'

// After a longer break, such as a tab in the background, the walk goes on from now. The server allows
// 12 steps at once, so it takes all the steps of this time.
const LONGEST_CATCH_UP_MILLIS = 500

/** One step: its running number and the direction, both parts from -100 to 100. */
export type Move = { step: number } & Point

/**
 * The own figure walks at once, without waiting for the server. Steps that the server has not
 * counted yet are kept and put on top of the place it reports, so a refused step corrects itself.
 */
export class OwnWalk {
  private place: Point
  private before: Point
  private waiting: (Move & { pace: number })[] = []
  private lastStep: number
  private sinceStep = 0
  /** How far the server's answers have moved the figure altogether. */
  corrected = 0

  constructor(
    private readonly map: WorldMap,
    from: Point & { step: number },
    private readonly send: (move: Move) => void,
  ) {
    this.place = { x: from.x, y: from.y }
    this.before = this.place
    this.lastStep = from.step
  }

  /** @param pace the part of the full speed, less than 1 in a costume */
  advance(millis: number, direction: Point, pace: number) {
    this.sinceStep += Math.min(millis, LONGEST_CATCH_UP_MILLIS)
    while (this.sinceStep >= STEP_MILLIS) {
      this.sinceStep -= STEP_MILLIS
      this.before = this.place
      if (direction.x !== 0 || direction.y !== 0) {
        this.lastStep += 1
        const move = { step: this.lastStep, x: direction.x, y: direction.y }
        this.waiting.push({ ...move, pace })
        this.place = stepFrom(this.place, move, pace, this.map)
        this.send(move)
      }
    }
  }

  serverSays(place: Point, countedStep: number) {
    this.waiting = this.waiting.filter(({ step }) => step > countedStep)
    const now = this.waiting.reduce((from, move) => stepFrom(from, move, move.pace, this.map), {
      x: place.x,
      y: place.y,
    })
    const byX = now.x - this.place.x
    const byY = now.y - this.place.y
    if (byX !== 0 || byY !== 0) {
      this.corrected += Math.hypot(byX, byY)
      this.before = { x: this.before.x + byX, y: this.before.y + byY }
      this.place = now
    }
  }

  /** The place to draw: between the last two steps, so that it moves with every picture. */
  shown(): Point {
    const part = this.sinceStep / STEP_MILLIS
    return {
      x: this.before.x + (this.place.x - this.before.x) * part,
      y: this.before.y + (this.place.y - this.before.y) * part,
    }
  }
}
