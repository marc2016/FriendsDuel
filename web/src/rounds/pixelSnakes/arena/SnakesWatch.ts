import type {
  CoinView,
  PixelSnakesEffectUnion,
  PixelSnakesView,
  SeenSnake,
  SnakesPicture,
  Team,
} from '@/generated/messages'
import type { RoundEffect } from '@/rounds/roundTypes'
import {
  COIN_DISTANCE,
  START_LENGTH,
  TICKS_PER_LENGTH,
  TICK_MILLIS,
  moved,
  straightTrail,
  wrapped,
  type Point,
} from './moves'

/** So many ticks at most the snakes go on without news from the server. */
const MOST_ALONE = 8
/** So far ahead of the last picture everybody is shown, about the way of a picture to the device. */
const PICTURE_ON_ITS_WAY = 1
const FIRST_LEAD = 1
const MOST_LEAD = 10
const LARGE_MARGIN = 1
// So far apart only a pause of the evening or a new connection moves the clocks.
const NEW_CLOCK_MILLIS = 500
/** In this time most of a difference between the shown and the reported place fades. */
const FADING_MILLIS = 90
/** A snake that jumps this far came back at another place. */
const JUMP = 40
/** A difference moves only so many places behind the head. */
const BENDS = 14
/** A view this much older than the last picture means that the server started anew. */
const STARTED_ANEW_TICKS = 40

/** The own direction is sent at most every so many ticks, and only when it changed so far. */
const TELL_EVERY_TICKS = 2
const TELL_FROM_DEGREES = 2

export type Send = (command: string) => void

/** Which way the player pushes the stick or the keys; 0, 0 for none. */
export type Direction = () => Point

export type ShownSnake = {
  nickname: string
  team: Team
  colour: string
  mine: boolean
  /** The middle line, the head first. */
  line: Point[]
  heading: number
  length: number
}

export type CrashedSnake = Pick<ShownSnake, 'nickname' | 'line'> & { at: number }

type Steering = { tick: number; angle: number }

/**
 * What this device knows about the arena. Between two pictures of the server it moves all snakes on
 * by the same rules, so nobody is shown late. The device of a player is a little further ahead, so
 * that the own steering is seen at once and still reaches the server in time.
 */
export class SnakesWatch {
  private view: PixelSnakesView
  private picture: SnakesPicture
  private coinsNow: CoinView[] = []
  /** Where the bodies lie at the last picture, each with the head first. */
  private trails = new Map<string, Point[]>()
  /** The heads after the picture and after each tick this device moved them on. */
  private ahead: SeenSnake[][]
  private clockOffset: number | null = null
  private lead: number
  private steering: Steering[] = []
  private told: number | null = null
  private judged = 0
  private mayAct = false
  private differences = new Map<string, Point & { heading: number }>()
  private shownAt = 0
  private crashed: CrashedSnake[] = []

  constructor(
    view: PixelSnakesView,
    private readonly send: Send = () => {},
    private readonly now = () => performance.now(),
  ) {
    this.view = view
    this.picture = view.picture
    this.ahead = [view.picture.snakes]
    this.takeAll(view)
    this.lead = this.mine() ? FIRST_LEAD : PICTURE_ON_ITS_WAY
  }

  viewSays(view: PixelSnakesView) {
    const older = this.picture.tick - view.picture.tick
    const samePhase = view.phase === this.view.phase
    this.view = view
    if (samePhase && older > 0 && older < STARTED_ANEW_TICKS) {
      // Views reach this place later than pictures, so this one tells nothing new.
      return
    }
    if (!samePhase || older > 0) {
      this.clockOffset = null
      this.steering = []
      this.told = null
      this.differences.clear()
    }
    this.takeAll(view)
  }

  private takeAll(view: PixelSnakesView) {
    this.trails = new Map(
      view.snakes.map(({ nickname, trail }) => [
        nickname,
        Array.from({ length: trail.length / 2 }, (_, place) => ({
          x: trail[2 * place],
          y: trail[2 * place + 1],
        })),
      ]),
    )
    this.take(view.picture)
  }

  movementSays(movement: RoundEffect) {
    const said = movement as PixelSnakesEffectUnion
    if (said.type !== 'snakesMoved') {
      return
    }
    const { picture } = said
    const now = this.now()
    const before = this.clockOffset === null ? [] : this.snakes()
    const offset = picture.time - now
    // The fastest picture shows best how the clocks differ. It fades slowly in case they drift.
    this.clockOffset =
      this.clockOffset === null || Math.abs(offset - this.clockOffset) > NEW_CLOCK_MILLIS
        ? offset
        : Math.max(offset, this.clockOffset - 0.1)
    this.moveTrails(picture, before)
    this.take(picture)
    this.judgeLead()
    this.evenOut(before)
  }

  private moveTrails({ snakes }: SnakesPicture, shown: ShownSnake[]) {
    for (const snake of snakes) {
      const { nickname, x, y } = snake
      const trail = this.trails.get(nickname) ?? []
      if (snake.waiting > 0) {
        const last = shown.find((each) => each.nickname === nickname)
        if (trail.length > 0 && last) {
          this.crashed.push({ nickname, line: last.line, at: this.now() })
        }
        this.trails.set(nickname, [])
      } else if (trail.length === 0 || Math.hypot(trail[0].x - x, trail[0].y - y) > JUMP) {
        this.trails.set(nickname, straightTrail(snake))
        if (nickname === this.view.me) {
          // The server lets it go straight on until it hears of a direction again.
          this.told = null
          this.steering = []
        }
      } else {
        const longest = snake.length * TICKS_PER_LENGTH
        this.trails.set(nickname, [{ x, y }, ...trail.slice(0, longest - 1)])
      }
    }
  }

  private take(picture: SnakesPicture) {
    this.picture = picture
    this.coinsNow = picture.coins ?? this.coinsNow
    this.ahead = [picture.snakes]
    const steeredFor = this.mine()?.steeredFor ?? 0
    this.steering = this.steering.filter(({ tick }) => tick >= picture.tick || tick > steeredFor)
  }

  /** Goes further ahead when the own steering came too late, and back when it comes too early. */
  private judgeLead() {
    const mine = this.mine()
    if (!mine || mine.steeredFor === this.judged) {
      return
    }
    this.judged = mine.steeredFor
    if (mine.margin < 0) {
      this.lead = Math.min(MOST_LEAD, this.lead - mine.margin)
    } else if (mine.margin > LARGE_MARGIN) {
      this.lead = Math.max(0, this.lead - 0.5)
    }
  }

  /** The heads stay where they were shown and glide to where they really are. */
  private evenOut(before: ShownSnake[]) {
    this.differences.clear()
    this.shownAt = this.now()
    for (const snake of this.predicted()) {
      const shown = before.find(({ nickname }) => nickname === snake.nickname)
      const [head] = snake.line
      if (shown && Math.hypot(shown.line[0].x - head.x, shown.line[0].y - head.y) < JUMP) {
        this.differences.set(snake.nickname, {
          x: shown.line[0].x - head.x,
          y: shown.line[0].y - head.y,
          heading: wrapped(shown.heading - snake.heading),
        })
      }
    }
  }

  /** Whether the own actions count, which they do not while the evening is paused. */
  letAct(mayAct: boolean) {
    this.mayAct = mayAct
  }

  isPlayed() {
    return this.view.phase === 'playing'
  }

  arena() {
    return { width: this.view.width, height: this.view.height }
  }

  me() {
    return this.view.me
  }

  mine() {
    return this.picture.snakes.find(({ nickname }) => nickname === this.view.me)
  }

  /** What a snake is worth at the moment, also while it waits. */
  lengths() {
    return this.view.snakes.flatMap(({ nickname, team, colour }) => {
      const seen = this.picture.snakes.find((snake) => snake.nickname === nickname)
      return seen
        ? [{ nickname, team, colour, length: seen.length, waiting: seen.waiting > 0 }]
        : []
    })
  }

  /** The seconds until the own snake is back, 0 while it is in the arena. */
  secondsToWait() {
    return Math.ceil(((this.mine()?.waiting ?? 0) * TICK_MILLIS) / 1000)
  }

  /** The coins that no snake has just reached. */
  coins(snakes: ShownSnake[]) {
    return this.coinsNow.filter(({ x, y }) =>
      snakes.every(({ line: [head] }) => Math.hypot(head.x - x, head.y - y) > COIN_DISTANCE - 3),
    )
  }

  /** The snakes that crashed within the last moments, where they were. */
  crashes(within: number) {
    this.crashed = this.crashed.filter(({ at }) => this.now() - at < within)
    return this.crashed
  }

  /** The snakes in the arena, where they are shown at this moment. */
  snakes(): ShownSnake[] {
    const fading = Math.exp(-(this.now() - this.shownAt) / FADING_MILLIS)
    return this.predicted().map((snake) => {
      const off = this.differences.get(snake.nickname)
      if (!off) {
        return snake
      }
      return {
        ...snake,
        heading: snake.heading + off.heading * fading,
        line: snake.line.map((point, place) => {
          const part = place < BENDS ? fading * (1 - place / BENDS) : 0
          return part === 0 ? point : { x: point.x + off.x * part, y: point.y + off.y * part }
        }),
      }
    })
  }

  private ticksShown() {
    if (!this.isPlayed() || this.clockOffset === null) {
      return this.picture.tick
    }
    const sincePicture = this.now() + this.clockOffset - this.picture.time
    const alone = Math.min(MOST_ALONE, Math.max(0, sincePicture / TICK_MILLIS))
    return this.picture.tick + alone + this.lead
  }

  private predicted(): ShownSnake[] {
    const ticks = this.ticksShown() - this.picture.tick
    const whole = Math.floor(ticks)
    const part = ticks - whole
    const next = this.after(whole + 1)
    return this.view.snakes.flatMap(({ nickname, team, colour }) => {
      const trail = this.trails.get(nickname) ?? []
      const index = this.picture.snakes.findIndex((snake) => snake.nickname === nickname)
      if (trail.length === 0 || index < 0) {
        return []
      }
      const seen = this.ahead[whole][index]
      const to = next[index]
      const passed = [
        ...this.ahead
          .slice(1, whole + 1)
          .reverse()
          .map((snakes) => snakes[index]),
        ...trail,
      ].slice(0, Math.max(START_LENGTH, seen.length) * TICKS_PER_LENGTH)
      const [head] = passed
      const tail = passed[passed.length - 1]
      const beforeTail = passed[passed.length - 2]
      return [
        {
          nickname,
          team,
          colour,
          mine: nickname === this.view.me,
          length: seen.length,
          heading: seen.heading + wrapped(to.heading - seen.heading) * part,
          line: [
            between(head, to, part),
            ...passed.slice(0, -1).map(({ x, y }) => ({ x, y })),
            between(tail, beforeTail, part),
          ],
        },
      ]
    })
  }

  private after(ticks: number): SeenSnake[] {
    while (this.ahead.length <= ticks) {
      const tick = this.picture.tick + this.ahead.length
      const own = this.steering.filter((steering) => steering.tick <= tick).at(-1)
      this.ahead.push(
        this.ahead.at(-1)!.map((snake) => {
          const wanted = snake.nickname === this.view.me && own ? own.angle : snake.wanted
          return this.inside(moved({ ...snake, wanted }))
        }),
      )
    }
    return this.ahead[ticks]
  }

  /** Whether it really crashed into the wall says the server. */
  private inside<Snake extends Point>(snake: Snake): Snake {
    return {
      ...snake,
      x: Math.min(this.view.width, Math.max(0, snake.x)),
      y: Math.min(this.view.height, Math.max(0, snake.y)),
    }
  }

  /** Called for every picture on the screen with the direction the player pushes. */
  steer({ x, y }: Point) {
    const mine = this.mine()
    if ((x === 0 && y === 0) || !this.mayAct || !this.isPlayed() || !mine || mine.waiting > 0) {
      return
    }
    const angle = (Math.round((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360
    const last = this.steering.at(-1)?.tick ?? this.judged
    const tick = Math.floor(this.ticksShown()) + 1
    const off = this.told === null ? 180 : Math.abs(((angle - this.told + 540) % 360) - 180)
    if (off < TELL_FROM_DEGREES || tick < last + TELL_EVERY_TICKS) {
      return
    }
    this.told = angle
    this.steering.push({ tick, angle })
    this.ahead = this.ahead.slice(0, Math.max(1, tick - this.picture.tick))
    this.send(`steer ${tick} ${angle}`)
  }
}

function between(from: Point, to: Point, part: number): Point {
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }
}
