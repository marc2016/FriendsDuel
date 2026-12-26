import type { SeenThrower, SnowballFightView } from '@/generated/messages'
import { ended, snowball, snowballFightView, thrower } from '../fixtures'
import { FightWatch, SHOWN_LATER_MILLIS, ballName } from './FightWatch'

const STARTED = 10_000

function fighting(anna: Partial<SeenThrower> = {}, changes: Partial<SnowballFightView> = {}) {
  let now = STARTED + 2000
  const send = vi.fn()
  const view = snowballFightView({ me: 'Anna', ...changes })
  view.throwers[0] = thrower('Anna', anna)
  const watch = new FightWatch(view, send, () => now)
  watch.startsAt(STARTED)
  watch.letAct(true)
  return {
    watch,
    send,
    commands: () => send.mock.calls.map(([command]) => command),
    after: (millis: number) => {
      now += millis
      watch.advance()
    },
  }
}

describe('throwing', () => {
  it('tells the server ball, direction and strength, and takes the ball at once', () => {
    const { watch, send } = fighting()
    watch.pullTo({ x: -65, y: 0 })
    expect(watch.preview()).not.toHaveLength(0)

    expect(watch.letFly()).toBe(true)

    expect(send).toHaveBeenCalledWith('throw SIZE_2 0 500 500', 2000)
    expect(watch.mine()?.balls).toHaveLength(2)
    expect(watch.preview()).toEqual([])
  })

  it('throws the chosen ball flat', () => {
    const { watch, commands } = fighting({ balls: ['SIZE_2', 'SIZE_5'] })
    watch.choose('SIZE_5')
    watch.throwLike('flat')
    watch.pullTo({ x: -130, y: 0 })
    watch.letFly()
    expect(commands()).toEqual(['throw SIZE_5 0 120 1000'])
    expect(watch.chosen()).toBe('SIZE_2')
  })

  it('takes a tiny pull for a slip of the finger', () => {
    const { watch, send } = fighting()
    watch.pullTo({ x: -4, y: 2 })
    expect(watch.letFly()).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it('stands still and throws nothing else while the own ball flies', () => {
    const { watch, commands, after } = fighting()
    watch.pullTo({ x: -65, y: 0 })
    watch.letFly()
    watch.movementSays({ type: 'snowballThrown', ball: snowball(7, { thrownAt: 2000 }) })

    watch.steer({ x: 1, y: 0 })
    after(1200)
    watch.pullTo({ x: -65, y: 0 })
    expect(watch.letFly()).toBe(false)
    expect(watch.hint()).toBe('Dein Ball fliegt …')
    expect(commands()).toHaveLength(1)

    watch.movementSays(ended(7, { time: 3200 }))
    after(100)
    expect(commands().at(-1)).toBe('walk 0')
  })

  it('is impossible while frozen', () => {
    const { watch } = fighting({ frozenUntil: 3000 })
    watch.pullTo({ x: -65, y: 0 })
    expect(watch.letFly()).toBe(false)
    expect(watch.hint()).toBe('Eingefroren!')
  })
})

describe('walking', () => {
  it('sends a direction only when it changes', () => {
    const { watch, commands, after } = fighting()
    watch.steer({ x: 0, y: 1 })
    after(100)
    watch.steer({ x: 0.05, y: 0.9 })
    after(100)
    watch.steer({ x: 0, y: 0 })
    after(100)
    expect(commands()).toEqual(['walk 90', 'stop'])
  })
})

describe('forming', () => {
  it('ducks, lets the ball grow and takes it on standing up', () => {
    const { watch, commands, after } = fighting({ balls: ['SIZE_2'] })
    watch.form(true)
    expect(watch.hint()).toBe('Schnee sammeln …')
    after(1900)
    expect(watch.hint()).toBe('Größe 3')

    watch.form(false)

    expect(commands()).toEqual(['duck', 'stand'])
    expect(watch.mine()?.balls).toEqual(['SIZE_2', 'SIZE_3'])
    expect(watch.isDucked()).toBe(false)
  })

  it('brings nothing with full hands', () => {
    const { watch, after } = fighting()
    watch.form(true)
    after(3000)
    expect(watch.hint()).toBe('Geduckt, Hände voll')
    watch.form(false)
    expect(watch.mine()?.balls).toHaveLength(3)
  })

  it('is suggested when no ball is left', () => {
    expect(fighting({ balls: [] }).watch.hint()).toBe('Kein Ball mehr: Forme einen!')
  })
})

describe('what is shown', () => {
  it('shows a ball a little later and until its end', () => {
    const { watch, after } = fighting({}, { flying: [snowball(1, { thrownAt: 2000 })] })
    expect(watch.shownBalls()).toEqual([])
    after(SHOWN_LATER_MILLIS)
    expect(watch.shownBalls()).toHaveLength(1)

    watch.movementSays(ended(1, { time: 2100, end: 'WALL' }))
    // A view without the ball must not take it away before its end is shown.
    watch.viewSays(snowballFightView({ me: 'Anna' }))
    expect(watch.takeEnds()).toEqual([])
    after(100)
    expect(watch.shownBalls()).toEqual([])
    expect(watch.takeEnds()).toMatchObject([{ end: 'WALL', thrown: { id: 1 } }])
    expect(watch.takeEnds()).toEqual([])
  })

  it('lets a hit wall crumble and a caught balloon vanish', () => {
    const { watch } = fighting(
      {},
      {
        flying: [snowball(1)],
        balloons: [{ id: 4, x: 12, z: 5, start: 0, caught: false }],
      },
    )
    expect(watch.balloon()).toBeDefined()
    const wall = { id: 0, team: 'RED', x: 9.2, z: 5.5, left: 8 } as const
    watch.movementSays(ended(1, { end: 'BALLOON', wall, balloon: 4 }))
    expect(watch.walls()[0].left).toBe(8)
    expect(watch.balloon()).toBeUndefined()
  })

  it.each([
    [ended(1, { end: 'HIT', target: 'Carla', points: 2 }), 'Carla getroffen! +2'],
    [ended(1, { end: 'FELL_APART' }), 'Zerfallen!'],
    [ended(1, { end: 'WALL' }), 'In die Mauer!'],
    [ended(1, { end: 'BALLOON' }), 'Riesenschneeball!'],
    [ended(1, { end: 'HARMLESS' }), 'Noch geschützt!'],
    [ended(1), 'Daneben!'],
  ])('says what became of the own ball %#', (end, text) => {
    const { watch, after } = fighting({}, { flying: [snowball(1)] })
    watch.movementSays(end)
    expect(watch.lastNews()).toBe(text)
    after(2000)
    expect(watch.lastNews()).toBe('')
  })

  it('tells who was hit, but nothing about the balls of others', () => {
    const flying = [
      snowball(1, { nickname: 'Carla', team: 'BLUE' }),
      snowball(2, { nickname: 'Carla', team: 'BLUE' }),
    ]
    const { watch } = fighting({}, { flying })
    watch.movementSays(ended(2))
    expect(watch.lastNews()).toBe('')
    watch.movementSays(ended(1, { end: 'HIT', target: 'Anna', points: 2 }))
    expect(watch.lastNews()).toBe('Getroffen!')
  })

  it('adds up the points of a team', () => {
    const { watch } = fighting({ points: 3 })
    watch.movementSays({ type: 'throwerChanged', thrower: thrower('Ben', { points: 4 }) })
    expect(watch.sumOf('RED')).toBe(7)
  })
})

it('stands still while the evening is paused', () => {
  const { watch, after } = fighting()
  watch.startsAt(null)
  after(5000)
  expect(watch.time()).toBe(2000)
})

it('names the balls', () => {
  expect([ballName('SIZE_4'), ballName('GIANT')]).toEqual(['Größe 4', 'Riesenball'])
})
