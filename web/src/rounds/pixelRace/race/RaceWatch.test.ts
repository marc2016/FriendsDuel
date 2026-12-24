import type { RacePicture } from '@/generated/messages'
import { carAt, pixelRaceView, racePicture } from '../fixtures'
import { RaceWatch } from './RaceWatch'
import { step } from './car'
import { roadOf } from './road'

const STRAIGHT = { steer: 0, turbo: false, slips: false, spins: false }

function watching(me: string | null = 'Anna') {
  let now = 0
  const sent: string[] = []
  const watch = new RaceWatch(
    pixelRaceView({ me }),
    (command) => sent.push(command),
    () => now,
  )
  watch.letAct(true)
  const says = (changes: Partial<RacePicture> = {}) =>
    watch.movementSays({ type: 'carsMoved', picture: racePicture(changes) } as never)
  return { watch, sent, says, pass: (millis: number) => (now += millis) }
}

function xOf(watch: RaceWatch, number = 0) {
  return watch.cars().find((car) => car.number === number)!.x
}

describe('what a device knows about the race', () => {
  it('shows the cars at once until the first picture comes', () => {
    const { watch, pass } = watching()
    pass(500)

    expect(watch.cars()).toHaveLength(3)
  })

  it('drives the cars on by itself between two pictures', () => {
    const { watch, says, pass } = watching(null)
    says()
    const before = carAt(0, 60)
    const next = step(before, STRAIGHT, roadOf('WALDSEE'))
    // A picture is already one tick old when it arrives.
    expect(watch.cars()[0].x).toBeCloseTo(next.x, 6)

    pass(50)

    expect(watch.cars()[0].x).toBeCloseTo(step(next, STRAIGHT, roadOf('WALDSEE')).x, 6)
  })

  it('stops the cars when no more news comes', () => {
    const { watch, says, pass } = watching(null)
    says()
    pass(1_000)
    const x = xOf(watch)

    pass(1_000)

    expect(xOf(watch)).toBe(x)
  })

  it('turns the own car before the server knows of it', () => {
    const { watch, sent, says, pass } = watching()
    says()
    const straight = watch.cars()[0].heading

    watch.steer(1)

    // One tick ahead of tick 100, so the next one is 102.
    expect(sent).toEqual(['steer 102 1'])
    pass(150)
    expect(watch.cars()[0].heading).toBeGreaterThan(straight + 0.05)
    expect(watch.cars()[1].heading).toBeCloseTo(carAt(1, 50).heading, 6)
  })

  it('keeps a short tap and sends every change once', () => {
    const { watch, sent, says } = watching()
    says()

    watch.steer(-1)
    watch.steer(-1)
    watch.steer(0)

    expect(sent).toEqual(['steer 102 -1', 'steer 103 0'])
  })

  it('does not jump when the server confirms what the device foresaw', () => {
    const { watch, says, pass } = watching()
    says()
    watch.steer(1)
    pass(100)
    const shown = watch.cars()[0]
    let car = carAt(0, 60)
    for (const steer of [0, 0]) {
      car = { ...car, ...step(car, { ...STRAIGHT, steer }, roadOf('WALDSEE')) }
    }

    says({
      time: 10_100,
      tick: 102,
      cars: [{ ...car, steeredFor: 102, margin: 1 }, carAt(1, 50), carAt(2, 40)],
    })

    expect(watch.cars()[0].x).toBeCloseTo(shown.x, 6)
    pass(50)
    expect(watch.cars()[0].heading).toBeGreaterThan(shown.heading)
  })

  it('glides to where the server says the car is', () => {
    const { watch, says, pass } = watching(null)
    says()
    const y = watch.cars()[0].y

    says({ cars: [{ ...carAt(0, 60), y: y + 10 }, carAt(1, 50), carAt(2, 40)] })

    expect(watch.cars()[0].y).toBeCloseTo(y, 1)
    pass(400)
    expect(watch.cars()[0].y).toBeGreaterThan(y + 8)
  })

  it('shows a car that was put back on the road there at once', () => {
    const { watch, says } = watching(null)
    says()

    says({ cars: [carAt(0, 100, { speed: 0 }), carAt(1, 50), carAt(2, 40)] })

    expect(Math.hypot(xOf(watch) - carAt(0, 100).x)).toBeLessThan(2)
  })

  it('goes further ahead when the steering came too late', () => {
    const { watch, sent, says } = watching()
    says()
    watch.steer(1)

    says({ cars: [carAt(0, 60, { steeredFor: 102, margin: -2 }), carAt(1, 50), carAt(2, 40)] })
    watch.steer(0)

    // Two ticks more than before.
    expect(sent.at(-1)).toBe('steer 104 0')
  })

  it('comes back when the steering arrives needlessly early', () => {
    const { watch, sent, says } = watching()
    says()
    watch.steer(1)

    for (const [steeredFor, direction] of [
      [102, 0],
      [103, 1],
    ] as const) {
      says({ cars: [carAt(0, 60, { steeredFor, margin: 3 }), carAt(1, 50), carAt(2, 40)] })
      watch.steer(direction)
    }
    says({ tick: 105, time: 10_250, cars: [carAt(0, 62, { steeredFor: 104, margin: 3 })] })
    watch.steer(0)

    // No longer ahead, so the very next tick.
    expect(sent.at(-1)).toBe('steer 106 0')
  })

  it('sends a button that is held before the start only when the race is on', () => {
    const sent: string[] = []
    const watch = new RaceWatch(pixelRaceView({ me: 'Anna', phase: 'ready' }), (command) =>
      sent.push(command),
    )
    watch.letAct(true)
    watch.steer(-1)
    expect(sent).toEqual([])

    watch.viewSays(pixelRaceView({ me: 'Anna', picture: racePicture({ tick: 0, time: 0 }) }))
    watch.advance()

    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatch(/^steer \d+ -1$/)
  })

  it('does nothing while the evening is paused', () => {
    const { watch, sent, says } = watching()
    says({ cars: [carAt(0, 60, { extra: 'OEL' }), carAt(1, 50), carAt(2, 40)] })
    watch.letAct(false)

    watch.steer(1)
    watch.useExtra()
    expect(sent).toEqual([])

    watch.letAct(true)
    watch.useExtra()
    expect(sent).toEqual(['steer 102 1', 'use'])
  })

  it('hides cars in the finish and boxes that are gone', () => {
    const { watch, says } = watching(null)
    says({
      cars: [carAt(0, 60, { finished: true }), carAt(1, 50), carAt(2, 40)],
      boxesGone: [0, 4],
    })

    expect(watch.cars().map(({ number }) => number)).toEqual([1, 2])
    expect(watch.boxes()).toHaveLength(7)
    expect(watch.someoneFinished()).toBe(true)
  })

  it('knows the lap and who drives the wrong way', () => {
    const { watch, says } = watching()
    const { lap } = roadOf('WALDSEE')
    expect(watch.lapOf(carAt(0, -5))).toBe(1)
    expect(watch.lapOf(carAt(0, lap + 1))).toBe(2)
    expect(watch.lapOf(carAt(0, 9 * lap))).toBe(3)
    expect(watch.goesBackwards()).toBe(false)

    says({ cars: [carAt(0, 60, { heading: carAt(0, 60).heading + 3 })] })

    expect(watch.goesBackwards()).toBe(true)
  })
})
