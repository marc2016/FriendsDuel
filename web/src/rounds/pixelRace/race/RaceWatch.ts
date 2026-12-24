import type {
  PixelRaceEffectUnion,
  PixelRaceView,
  RacePicture,
  SeenCar,
} from '@/generated/messages'
import type { RoundEffect } from '@/rounds/roundTypes'
import { TICK_MILLIS, pushedApart, step } from './car'
import { roadOf, type Road } from './road'

/** So many ticks at most the cars drive on without news from the server. */
const MOST_ALONE = 8
/** So far ahead of the last picture everybody is shown, about the way of a picture to the device. */
const PICTURE_ON_ITS_WAY = 1
const FIRST_LEAD = 1
const MOST_LEAD = 10
/**
 * Steering that arrives more ticks than this before it counts makes the TV show it later than
 * necessary.
 */
const LARGE_MARGIN = 1
// So far apart only a pause of the evening or a new connection moves the clocks.
const NEW_CLOCK_MILLIS = 500
/** In this time most of a difference between the shown and the reported place fades. */
const FADING_MILLIS = 90
/** A car that jumps this far was put back on the road. */
const JUMP = 40

export type Send = (command: string) => void
export type Direction = -1 | 0 | 1

type Steering = { tick: number; direction: Direction }
type Difference = { x: number; y: number; heading: number }

const NO_DIFFERENCE: Difference = { x: 0, y: 0, heading: 0 }

function turned(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}

/**
 * What this device knows about the race. Between two pictures of the server it drives all cars on
 * by the same rules, so nobody is shown late. The device of a player is a little further ahead, so
 * that the own steering is seen at once and still reaches the server in time.
 */
export class RaceWatch {
  private view: PixelRaceView
  private picture: RacePicture
  /** The cars after the picture and after each tick this device drove them on. */
  private driven: SeenCar[][]
  private clockOffset: number | null = null
  private lead: number
  private steering: Steering[] = []
  private wanted: Direction = 0
  private told: Direction = 0
  private judged = 0
  private mayAct = false
  private differences = new Map<number, Difference>()
  private shownAt = 0

  constructor(
    view: PixelRaceView,
    private readonly send: Send = () => {},
    private readonly now = () => performance.now(),
  ) {
    this.view = view
    this.picture = view.picture
    this.driven = [view.picture.cars]
    this.lead = this.mine() ? FIRST_LEAD : PICTURE_ON_ITS_WAY
  }

  viewSays(view: PixelRaceView) {
    if (view.phase !== this.view.phase || view.picture.tick < this.picture.tick) {
      this.clockOffset = null
      this.steering = []
      this.told = 0
      this.differences.clear()
    }
    this.view = view
    this.take(view.picture)
  }

  movementSays(movement: RoundEffect) {
    const said = movement as PixelRaceEffectUnion
    if (said.type !== 'carsMoved') {
      return
    }
    const { picture } = said
    const now = this.now()
    const before = this.clockOffset === null ? [] : this.cars()
    const offset = picture.time - now
    // The fastest picture shows best how the clocks differ. It fades slowly in case they drift.
    this.clockOffset =
      this.clockOffset === null || Math.abs(offset - this.clockOffset) > NEW_CLOCK_MILLIS
        ? offset
        : Math.max(offset, this.clockOffset - 0.1)
    this.take(picture)
    this.judgeLead()
    this.evenOut(before)
  }

  private take(picture: RacePicture) {
    this.picture = picture
    this.driven = [picture.cars]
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

  /** The cars stay where they were shown and glide to where they really are. */
  private evenOut(before: SeenCar[]) {
    this.differences.clear()
    this.shownAt = this.now()
    const after = this.predicted()
    for (const car of after) {
      const shown = before.find(({ number }) => number === car.number)
      if (shown && Math.hypot(shown.x - car.x, shown.y - car.y) < JUMP) {
        this.differences.set(car.number, {
          x: shown.x - car.x,
          y: shown.y - car.y,
          heading: turned(shown.heading - car.heading),
        })
      }
    }
  }

  /** Whether the own actions count, which they do not while the evening is paused. */
  letAct(mayAct: boolean) {
    this.mayAct = mayAct
    this.tell()
  }

  isDriven() {
    return this.view.phase === 'racing'
  }

  track() {
    return this.view.track
  }

  private road(): Road {
    return roadOf(this.view.track)
  }

  drivers() {
    return this.view.drivers
  }

  myNumber() {
    return this.view.drivers.find(({ nickname }) => nickname === this.view.me)?.number
  }

  mine() {
    const number = this.myNumber()
    return this.picture.cars.find((car) => car.number === number)
  }

  traps() {
    return this.picture.traps
  }

  boxes() {
    return this.road()
      .boxSpots()
      .filter((_, index) => !this.picture.boxesGone.includes(index))
  }

  /** The cars still on the road, where they are shown at this moment. */
  cars(): SeenCar[] {
    const fading = Math.exp(-(this.now() - this.shownAt) / FADING_MILLIS)
    return this.predicted().map((car) => {
      const { x, y, heading } = this.differences.get(car.number) ?? NO_DIFFERENCE
      return {
        ...car,
        x: car.x + x * fading,
        y: car.y + y * fading,
        heading: car.heading + heading * fading,
      }
    })
  }

  private ticksShown() {
    if (!this.isDriven() || this.clockOffset === null) {
      return this.picture.tick
    }
    const sincePicture = this.now() + this.clockOffset - this.picture.time
    const alone = Math.min(MOST_ALONE, Math.max(0, sincePicture / TICK_MILLIS))
    return this.picture.tick + alone + this.lead
  }

  private predicted(): SeenCar[] {
    const ahead = this.ticksShown() - this.picture.tick
    const whole = Math.floor(ahead)
    const part = ahead - whole
    const from = this.after(whole)
    const to = part === 0 ? from : this.after(whole + 1)
    return from.flatMap((car, index) =>
      car.finished
        ? []
        : [
            {
              ...car,
              x: car.x + (to[index].x - car.x) * part,
              y: car.y + (to[index].y - car.y) * part,
              heading: car.heading + (to[index].heading - car.heading) * part,
            },
          ],
    )
  }

  private after(ticks: number): SeenCar[] {
    while (this.driven.length <= ticks) {
      const tick = this.picture.tick + this.driven.length - 1
      this.driven.push(this.stepped(this.driven.at(-1)!, tick))
    }
    return this.driven[ticks]
  }

  private stepped(cars: SeenCar[], tick: number): SeenCar[] {
    const me = this.myNumber()
    const road = this.road()
    const moved = cars.map((car) => {
      if (car.finished) {
        return car
      }
      const own = this.steering.filter((steering) => steering.tick <= tick).at(-1)
      const steer = car.number === me && own ? own.direction : car.steer
      const drive = { steer, turbo: car.turbo > 0, slips: car.slip > 0, spins: car.spin > 0 }
      return {
        ...car,
        ...step(car, drive, road),
        steer,
        turbo: Math.max(0, car.turbo - 1),
        slip: Math.max(0, car.slip - 1),
        spin: Math.max(0, car.spin - 1),
      }
    })
    const pushed = pushedApart(moved.filter(({ finished }) => !finished))
    return moved.map((car) => pushed.find(({ number }) => number === car.number) ?? car)
  }

  steer(direction: Direction) {
    this.wanted = direction
    this.tell()
  }

  useExtra() {
    if (this.mayAct && this.isDriven() && this.mine()?.extra) {
      this.send('use')
    }
  }

  /** Called for every picture on the screen, because a button may be held before the start. */
  advance() {
    this.tell()
  }

  private tell() {
    if (!this.mayAct || !this.isDriven() || this.wanted === this.told || !this.mine()) {
      return
    }
    const last = this.steering.at(-1)?.tick ?? this.judged
    const tick = Math.max(Math.floor(this.ticksShown()) + 1, last + 1)
    this.told = this.wanted
    this.steering.push({ tick, direction: this.wanted })
    this.driven = this.driven.slice(0, Math.max(1, tick - this.picture.tick + 1))
    this.send(`steer ${tick} ${this.wanted}`)
  }

  /** The lap a car is in, from 1 to the last one. */
  lapOf(car: SeenCar) {
    const lap = Math.floor(car.progress / this.road().lap) + 1
    return Math.min(this.view.laps, Math.max(1, lap))
  }

  /** All cars by their place at the moment. */
  ranking() {
    return [...this.picture.cars].sort((one, other) => one.place - other.place)
  }

  /** The lap of whoever leads. */
  lap() {
    const [first] = this.ranking()
    return first ? this.lapOf(first) : 1
  }

  someoneFinished() {
    return this.picture.cars.some(({ finished }) => finished)
  }

  goesBackwards() {
    const mine = this.mine()
    return (
      mine !== undefined &&
      !mine.finished &&
      Math.cos(mine.heading - this.road().headingAt(mine.progress)) < -0.4
    )
  }
}
