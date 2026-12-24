import type { PegThrown, SockHuntView } from '@/generated/messages'
import { hunter, sock, sockHuntView } from '../fixtures'
import { HuntWatch } from './HuntWatch'

const STARTED = 10_000

function hunting(changes: Partial<SockHuntView> = {}) {
  let now = STARTED + 2500
  const send = vi.fn()
  const watch = new HuntWatch(sockHuntView({ me: 'Anna', ...changes }), send, () => now)
  watch.startsAt(STARTED)
  watch.letAct(true)
  return {
    watch,
    send,
    after: (millis: number) => {
      now += millis
      watch.advance(millis)
    },
  }
}

function peg(changes: Partial<PegThrown> = {}): PegThrown {
  return {
    type: 'pegThrown',
    nickname: 'Anna',
    team: 'RED',
    x: 240,
    y: 120,
    time: 2500,
    sock: 0,
    points: 2,
    pair: false,
    ...changes,
  }
}

describe('throwing', () => {
  it('tells the server where and when, and takes a peg at once', () => {
    const { watch, send } = hunting()

    expect(watch.throwPeg({ x: 240.4, y: 119.8 })).toBe(true)

    expect(send).toHaveBeenCalledWith('throw 240 120', 2500)
    expect(watch.pegsLeft()).toBe(4)
    expect(watch.takeThrown()).toEqual([{ nickname: 'Anna', point: { x: 240, y: 120 } }])
  })

  it('reloads by itself after the last peg, which takes a second', () => {
    const { watch, send, after } = hunting({ pegs: 1 })

    watch.throwPeg()
    expect(watch.isReloading()).toBe(true)
    expect(watch.pegsLeft()).toBe(0)
    expect(watch.throwPeg()).toBe(false)

    after(1000)
    expect(watch.pegsLeft()).toBe(5)
    expect(watch.throwPeg()).toBe(true)
    expect(send.mock.calls.filter(([command]) => command === 'reload')).toEqual([])
  })

  it('reloads earlier when asked, but not with all pegs', () => {
    const { watch, send } = hunting()
    watch.reload()
    expect(send).not.toHaveBeenCalled()

    watch.throwPeg()
    watch.reload()

    expect(send).toHaveBeenLastCalledWith('reload', 2500)
    expect(watch.isReloading()).toBe(true)
  })

  it('does nothing before the hunt, while paused and for who only watches', () => {
    const early = hunting({ phase: 'ready' })
    expect(early.watch.throwPeg()).toBe(false)

    const paused = hunting()
    paused.watch.letAct(false)
    expect(paused.watch.throwPeg()).toBe(false)

    const watching = hunting({ me: null })
    expect(watching.watch.throwPeg()).toBe(false)
  })
})

describe('what the server says', () => {
  it('takes a caught sock out of the air and counts for the hunter and the team', () => {
    const { watch } = hunting()
    expect(watch.flying().map(({ id }) => id)).toEqual([0])

    watch.movementSays(peg())

    expect(watch.flying()).toEqual([])
    expect(watch.mine()).toMatchObject({ points: 2, socks: 1, pairs: 0 })
    expect(watch.sumOf('RED')).toBe(2)
    expect(watch.lastNews()).toBe('+2')
    expect(watch.takeLanded()).toHaveLength(1)
    // The own peg already flew when it was thrown.
    expect(watch.takeThrown()).toEqual([])
  })

  it('names pairs, golden socks and the cat for a moment', () => {
    const { watch, after } = hunting({ socks: [sock(0), sock(1, { colour: 'GOLD' })] })

    watch.movementSays(peg({ points: 5, pair: true }))
    expect(watch.lastNews()).toBe('Ein Paar! +5')
    watch.movementSays(peg({ sock: 1, points: 5 }))
    expect(watch.lastNews()).toBe('Goldsocke! +5')
    watch.movementSays(peg({ sock: null, points: -3 }))
    expect(watch.lastNews()).toBe('Die Katze! −3')
    expect(watch.isCatAwake()).toBe(true)

    after(3000)
    expect(watch.lastNews()).toBe('')
    expect(watch.isCatAwake()).toBe(false)
  })

  it('never shows a team less than nothing', () => {
    const { watch } = hunting({ hunters: [hunter('Anna', { points: -3 })] })
    expect(watch.sumOf('RED')).toBe(0)
  })

  it('knows which team needs a sock for a pair', () => {
    const { watch } = hunting({
      socks: [sock(0), sock(1), sock(2, { dotted: true })],
      caught: [{ sock: 0, team: 'BLUE' }],
    })

    expect(watch.wantedBy(sock(1))).toEqual(['BLUE'])
    expect(watch.wantedBy(sock(2, { dotted: true }))).toEqual([])
    watch.movementSays(peg({ sock: 1, team: 'BLUE', nickname: 'Carla' }))
    expect(watch.wantedBy(sock(1))).toEqual([])
  })

  it('moves the crosshairs of the others, but not the own one', () => {
    const { watch } = hunting()
    watch.aimAt({ x: 100, y: 100 })

    watch.movementSays({
      type: 'aimsMoved',
      aims: [
        { nickname: 'Anna', x: 1, y: 1 },
        { nickname: 'Carla', x: 300, y: 50 },
      ],
    })

    expect(watch.crosshairs().map(({ point }) => point)).toEqual([
      { x: 100, y: 100 },
      { x: 300, y: 50 },
    ])
  })
})

describe('the stick', () => {
  it('moves the crosshair, slower over a sock but carried along with it, and never out of the yard', () => {
    const free = hunting({ socks: [] })
    free.watch.steer({ x: 100, y: 0 })
    free.after(100)
    const far = free.watch.myAim().x - 240
    expect(far).toBeCloseTo(33)

    const over = hunting({ socks: [sock(0, { y: 180 })] })
    over.watch.steer({ x: 100, y: 0 })
    over.after(100)
    expect(over.watch.myAim().x - 240).toBeCloseTo(far * 0.45 + 11.2 * 0.7)

    free.after(5000)
    expect(free.watch.myAim().x).toBe(480)
  })

  it('tells the server at most ten times a second', () => {
    const { watch, send, after } = hunting({ socks: [] })
    watch.steer({ x: 100, y: 0 })
    for (let picture = 0; picture < 60; picture += 1) {
      after(1000 / 60)
    }
    expect(send.mock.calls.length).toBeGreaterThan(7)
    expect(send.mock.calls.length).toBeLessThanOrEqual(11)
  })
})

it('stands still while the evening is paused', () => {
  const { watch, after } = hunting()
  watch.startsAt(null)
  after(4000)
  expect(watch.time()).toBe(2500)
})
