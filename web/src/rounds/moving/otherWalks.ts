const KEPT_MILLIS = 2000
const MOST_DELAY_MILLIS = 400
// So far apart only a pause of the evening or a new connection moves the clocks.
const NEW_CLOCK_MILLIS = 1500

type Place = { x: number; y: number }

type Moment<Walker> = { time: number; walkers: Walker[] }

type Rhythm = {
  /** How far apart the reports of the server are. */
  reportMillis: number
  leastDelayMillis: number
  /** Over so many reports the places are evened out. */
  evenedOver: number
}

/**
 * The others are shown a moment late, between two places the server has really reported. So they
 * walk smoothly although the reports arrive unevenly. The more unevenly they arrive, the later the
 * others are shown.
 */
export class OtherWalks<Walker extends Place> {
  private moments: Moment<Walker>[] = []
  private clockOffset: number | null = null
  private latest = 0
  private delayMillis: number

  constructor(
    private readonly nameOf: (walker: Walker) => string | number,
    private readonly rhythm: Rhythm = { reportMillis: 50, leastDelayMillis: 100, evenedOver: 3 },
  ) {
    this.delayMillis = rhythm.leastDelayMillis
  }

  serverSays(time: number, walkers: Walker[], now: number) {
    if (this.clockOffset !== null && Math.abs(time - now - this.clockOffset) > NEW_CLOCK_MILLIS) {
      this.moments = []
      this.clockOffset = null
      this.latest = 0
    }
    this.moments.push({ time, walkers })
    this.moments = this.moments.filter((moment) => time - moment.time < KEPT_MILLIS)
    // The fastest report shows best how the clocks differ. It fades slowly in case they drift.
    const offset = time - now
    this.clockOffset =
      this.clockOffset === null ? offset : Math.max(offset, this.clockOffset - 0.05)
    this.latest = Math.max(this.clockOffset - offset, this.latest * 0.99)
    const wanted = Math.min(
      MOST_DELAY_MILLIS,
      Math.max(this.rhythm.leastDelayMillis, this.latest + this.rhythm.reportMillis * 1.5),
    )
    this.delayMillis += (wanted - this.delayMillis) * 0.2
  }

  /** The moment on the time line of the server that is shown now. */
  timeShown(now: number) {
    return this.clockOffset === null ? -Infinity : now + this.clockOffset - this.delayMillis
  }

  shown(now: number): Walker[] {
    if (this.clockOffset === null) {
      return []
    }
    // The steps of the others reach the server unevenly too, so one report may hold no step and the
    // next one two. The middle of three places close together evens that out.
    const at = this.timeShown(now)
    const [newest, ...earlier] = Array.from({ length: this.rhythm.evenedOver }, (_, reports) =>
      this.reportedAt(at - reports * this.rhythm.reportMillis),
    )
    return newest.map((walker) => {
      const places = earlier.flatMap((walkers) =>
        walkers.filter((other) => this.nameOf(other) === this.nameOf(walker)),
      )
      const middle = (part: 'x' | 'y') =>
        places.reduce((sum, place) => sum + place[part], walker[part]) / (places.length + 1)
      return { ...walker, x: middle('x'), y: middle('y') }
    })
  }

  private reportedAt(at: number): Walker[] {
    const next = this.moments.findIndex(({ time }) => time > at)
    if (next === -1) {
      return this.moments.at(-1)!.walkers
    }
    if (next === 0) {
      return this.moments[0].walkers
    }
    const from = this.moments[next - 1]
    const to = this.moments[next]
    const part = (at - from.time) / (to.time - from.time)
    return to.walkers.map((walker) => {
      const before = from.walkers.find((other) => this.nameOf(other) === this.nameOf(walker))
      return before
        ? {
            ...walker,
            x: before.x + (walker.x - before.x) * part,
            y: before.y + (walker.y - before.y) * part,
          }
        : walker
    })
  }
}
