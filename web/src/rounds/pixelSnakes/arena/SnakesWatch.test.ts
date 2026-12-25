import type { SnakesPicture } from '@/generated/messages'
import { seenSnake, snakesPicture, snakesView } from '../fixtures'
import { SnakesWatch } from './SnakesWatch'
import { moved } from './moves'

const UP = { x: 0, y: -100 }
const NONE = { x: 0, y: 0 }

function watching(me: string | null = 'Anna') {
  let now = 0
  const sent: string[] = []
  const watch = new SnakesWatch(
    snakesView({ me }),
    (command) => sent.push(command),
    () => now,
  )
  watch.letAct(true)
  const says = (changes: Partial<SnakesPicture> = {}) =>
    watch.movementSays({ type: 'snakesMoved', picture: snakesPicture(changes) } as never)
  return { watch, sent, says, pass: (millis: number) => (now += millis) }
}

function shown(watch: SnakesWatch, name = 'Anna') {
  return watch.snakes().find(({ nickname }) => nickname === name)
}

describe('how a snake moves', () => {
  it('goes the same way as on the server', () => {
    const turning = moved(seenSnake('Anna', 200, 200, { wanted: 330 }))

    expect(turning.heading).toBe(-0.21)
    expect(turning).toMatchObject({ x: 202.64, y: 199.44 })
    let snake = turning
    for (let tick = 0; tick < 5; tick += 1) snake = moved(snake)
    expect(snake.heading).toBeCloseTo(-Math.PI / 6, 3)
  })
})

describe('what a device knows about the arena', () => {
  it('shows the snakes in the arena at once, with their whole bodies', () => {
    const { watch } = watching()

    expect(watch.snakes().map(({ nickname }) => nickname)).toEqual(['Anna', 'Ben', 'Carla'])
    expect(shown(watch)).toMatchObject({ mine: true, length: 3 })
    expect(shown(watch)!.line[0]).toEqual({ x: 400, y: 300 })
    expect(shown(watch)!.line.at(-1)!.x).toBeCloseTo(400 - 17 * 2.7, 6)
  })

  it('moves the snakes on evenly between two pictures and stops without news', () => {
    const { watch, says, pass } = watching(null)
    says()
    // A picture is already one tick old when it arrives.
    expect(shown(watch)!.line[0].x).toBeCloseTo(402.7, 6)
    pass(25)
    expect(shown(watch)!.line[0].x).toBeCloseTo(404.05, 6)
    pass(5_000)
    const { x } = shown(watch)!.line[0]
    pass(1_000)
    expect(shown(watch)!.line[0].x).toBe(x)
  })

  it('keeps the way of the head as the body and lets it grow', () => {
    const { watch, says, pass } = watching(null)
    says()
    pass(50)
    says({ tick: 101, time: 10_050, snakes: [seenSnake('Anna', 402.7, 300, { length: 4 })] })

    expect(shown(watch)).toMatchObject({ length: 4 })
    expect(watch.lengths()).toEqual([
      { nickname: 'Anna', team: 'RED', colour: 'pink', length: 4, waiting: false },
    ])
  })

  it('turns the own snake before the server knows of it', () => {
    const { watch, sent, says, pass } = watching()
    says()

    watch.steer(UP)
    pass(100)

    // One tick ahead of tick 100, so the next one is 102.
    expect(sent).toEqual(['steer 102 270'])
    expect(shown(watch)!.heading).toBeLessThan(-0.2)
    expect(shown(watch, 'Ben')!.heading).toBe(0)
  })

  it('moves the own snake evenly in a curve although the pictures come unevenly', () => {
    const { watch, sent, says, pass } = watching()
    let server = seenSnake('Anna', 400, 300)
    let steered: { tick: number; angle: number }[] = []
    let tick = 100
    says()
    const steps: number[] = []
    let last = shown(watch)!.line[0]
    for (let frame = 1; frame <= 240; frame += 1) {
      pass(1000 / 60)
      // The way to the device takes up to 30 ms longer for some pictures.
      const late = (tick % 3) * 15
      if (frame * (1000 / 60) >= (tick - 99) * 50 + late) {
        tick += 1
        const now = steered.filter((each) => each.tick <= tick).at(-1)
        server = { ...moved({ ...server, wanted: now?.angle ?? server.wanted }) }
        says({ tick, time: 10_000 + (tick - 100) * 50, snakes: [server] })
      }
      const angle = (frame * 2) % 360
      const turn = (angle * Math.PI) / 180
      watch.steer({ x: Math.cos(turn) * 100, y: Math.sin(turn) * 100 })
      steered = sent.map((command) => {
        const [, from, to] = command.split(' ').map(Number)
        return { tick: from, angle: to }
      })
      const [head] = shown(watch)!.line
      steps.push(Math.hypot(head.x - last.x, head.y - last.y))
      last = head
    }

    // 54 units a second are 0.9 in each of 60 pictures.
    const settled = steps.slice(30)
    expect(Math.min(...settled)).toBeGreaterThan(0.6)
    expect(Math.max(...settled)).toBeLessThan(1.2)
  })

  it('sends a direction only when it changed, and not too often', () => {
    const { watch, sent, says, pass } = watching()
    says()

    watch.steer(UP)
    watch.steer(UP)
    watch.steer(NONE)
    watch.steer({ x: 100, y: 0 })
    expect(sent).toHaveLength(1)
    pass(100)
    watch.steer({ x: 100, y: 0 })

    expect(sent).toEqual(['steer 102 270', 'steer 104 0'])
  })

  it('sends nothing before the start, while waiting or in a pause', () => {
    const before = new SnakesWatch(snakesView({ phase: 'countdown' }), () => {
      throw new Error('too early')
    })
    before.letAct(true)
    before.steer(UP)

    const waits = watching('Dirk')
    waits.says()
    waits.watch.steer(UP)
    expect(waits.sent).toEqual([])
    expect(waits.watch.secondsToWait()).toBe(2)

    const paused = watching()
    paused.says()
    paused.watch.letAct(false)
    paused.watch.steer(UP)
    expect(paused.sent).toEqual([])
  })

  it('tells the held direction again when the own snake is back after a crash', () => {
    const { watch, sent, says, pass } = watching()
    says()
    watch.steer(UP)
    pass(50)
    says({ tick: 101, time: 10_050, snakes: [seenSnake('Anna', 0, 0, { waiting: 40 })] })
    expect(shown(watch)).toBeUndefined()
    expect(watch.crashes(600)).toHaveLength(1)
    pass(2_000)
    says({
      tick: 141,
      time: 12_050,
      snakes: [seenSnake('Anna', 100, 100, { steeredFor: 102, margin: 1 })],
    })
    expect(shown(watch)!.line).toHaveLength(19)
    expect(watch.crashes(600)).toHaveLength(0)

    watch.steer(UP)

    expect(sent).toHaveLength(2)
  })

  it('goes further ahead when the own steering came too late', () => {
    const { watch, says } = watching()
    says()
    const near = shown(watch)!.line[0].x
    says({
      snakes: [seenSnake('Anna', 400, 300, { steeredFor: 98, margin: -2 })],
    })

    // It glides there, so a new device shows how far ahead it is now.
    expect(shown(watch)!.line[0].x).toBeCloseTo(near, 6)
  })

  it('keeps the coins until they change and hides the ones a head has reached', () => {
    const { watch, says } = watching(null)
    says({ coins: null })
    expect(watch.coins(watch.snakes())).toHaveLength(2)

    says({ coins: [{ x: 405, y: 300 }] })
    expect(watch.coins(watch.snakes())).toHaveLength(0)
  })

  it('takes no older view, but a new phase', () => {
    const { watch, says } = watching()
    says({ tick: 110, snakes: [seenSnake('Anna', 430, 300)] })

    watch.viewSays(snakesView())
    expect(shown(watch)!.line[1].x).toBeGreaterThan(425)
    watch.viewSays(snakesView({ phase: 'countdown' }))
    expect(shown(watch)!.line[0].x).toBe(400)
    expect(watch.isPlayed()).toBe(false)
  })
})
