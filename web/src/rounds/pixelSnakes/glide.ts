import type { Direction, PixelSnakesView, SnakeView } from '@/generated/messages'

/** A place on the field in columns and rows; between two places while a snake glides. */
export type Point = { x: number; y: number }

export type GlidingSnake = {
  snake: SnakeView
  /** The middle line from the head to the end of the tail. */
  line: Point[]
  direction: Direction
  /** Its next step is a crash: it stays where it is until it disappears. */
  crashes: boolean
}

export type GlidingPicture = { snakes: GlidingSnake[]; coins: number[] }

/** With more steps than this still to show, the picture jumps ahead, such as after a hidden tab. */
const MOST_STEPS_BEHIND = 3

/** So many steps behind are normal: they hide that steps arrive a little early or late. */
const CALM_STEPS_BEHIND = 1.35

function between(from: Point, to: Point, part: number): Point {
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }
}

function sameStep(one: PixelSnakesView, other: PixelSnakesView) {
  return other.snakes.every((snake) => {
    const before = one.snakes.find((each) => each.nickname === snake.nickname)
    return before?.cells[0] === snake.cells[0] && before?.waiting === snake.waiting
  })
}

/**
 * Turns the steps of the server into an even movement: it always glides from one step to the next
 * at the speed of the game, about one step behind the server.
 */
export class Glide {
  private steps: PixelSnakesView[]
  /** How far the picture is from the first to the second of the steps, 0 to 1. */
  private part = 0
  private shownAt = 0

  constructor(view: PixelSnakesView) {
    this.steps = [view]
  }

  get moving() {
    return this.steps.length > 1
  }

  add(view: PixelSnakesView, now: number) {
    const last = this.steps[this.steps.length - 1]
    if (view.phase === 'countdown') {
      this.steps = [view]
      this.part = 0
    } else if (sameStep(last, view)) {
      this.steps[this.steps.length - 1] = view
    } else {
      if (!this.moving) {
        this.shownAt = now
      }
      this.steps.push(view)
      if (this.steps.length - 1 - this.part > MOST_STEPS_BEHIND) {
        this.steps = this.steps.slice(-2)
        this.part = 0
      }
    }
  }

  advanceTo(now: number) {
    if (!this.moving) {
      return
    }
    const seconds = Math.max(0, now - this.shownAt) / 1000
    this.shownAt = Math.max(now, this.shownAt)
    const behind = this.steps.length - 1 - this.part
    const speed = 1 + Math.max(0, behind - CALM_STEPS_BEHIND)
    this.part += seconds * this.steps[0].stepsPerSecond * speed
    while (this.part >= 1 && this.moving) {
      this.steps.shift()
      this.part -= 1
    }
    if (!this.moving) {
      this.part = 0
    }
  }

  picture(): GlidingPicture {
    const [from, to] = this.steps
    const middle = (place: number): Point => ({
      x: (place % from.width) + 0.5,
      y: Math.floor(place / from.width) + 0.5,
    })
    return {
      coins: from.coins,
      snakes: from.snakes
        .filter((snake) => snake.cells.length > 0)
        .map((snake) => {
          const next = to?.snakes.find((each) => each.nickname === snake.nickname)
          const line = snake.cells.map(middle)
          if (!next || next.cells.length === 0) {
            return { snake, line, direction: snake.direction, crashes: next !== undefined }
          }
          if (this.part > 0) {
            if (next.cells.length === snake.cells.length) {
              const end = line.length - 1
              line[end] = between(line[end], line[end - 1], this.part)
            }
            line.unshift(between(middle(snake.cells[0]), middle(next.cells[0]), this.part))
          }
          return { snake, line, direction: next.direction, crashes: false }
        }),
    }
  }
}
