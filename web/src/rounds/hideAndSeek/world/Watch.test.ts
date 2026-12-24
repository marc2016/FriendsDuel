import type { HiddenWalks, HideAndSeekFigure, LitWalks, Thing } from '@/generated/messages'
import { SEEKERS, figure, hideAndSeekView } from '../fixtures'
import { Watch } from './Watch'

const RIGHT = { x: 100, y: 0 }

function lit(figures: HideAndSeekFigure[], things: Thing[] = [], time = 50): LitWalks {
  return { type: 'litWalks', time, figures, things, rustles: [] }
}

function hidden(figures: HideAndSeekFigure[], time = 50): HiddenWalks {
  return { type: 'hiddenWalks', time, figures }
}

const asAnna = (changes = {}) =>
  hideAndSeekView({ me: 'Anna', ofTheHiders: true, figures: [figure('Anna')], ...changes })

function watching(view = asAnna()) {
  const sent: string[] = []
  const clock = { now: 0 }
  const watch = new Watch(
    view,
    (command) => sent.push(command),
    () => clock.now,
  )
  watch.letWalk(true)
  return { watch, sent, clock }
}

const names = (watch: Watch) => watch.figures().map(({ nickname }) => nickname)

describe('what a device knows about the world', () => {
  it('sends every own step with the half it belongs to', () => {
    const { watch, sent } = watching(asAnna({ half: 2 }))

    watch.advance(100, RIGHT)

    expect(sent).toEqual(['walk 2 1 100 0', 'walk 2 2 100 0'])
    expect(watch.figures()[0].x).toBe(716)
  })

  it('slides in a costume before the server has answered', () => {
    const { watch, sent } = watching()

    watch.dress('BARREL')
    watch.movementSays(hidden([figure('Anna')]))
    watch.advance(50, RIGHT)
    watch.advance(50, { x: 0, y: 0 })

    expect(sent).toEqual(['costume BARREL', 'walk 1 1 100 0'])
    expect(watch.figures()[0]).toMatchObject({ x: 711.5, costume: 'BARREL' })
  })

  it('believes the server when it does not know the costume', () => {
    const { watch, clock } = watching()
    watch.dress('BARREL')
    clock.now = 1100

    watch.movementSays(hidden([figure('Anna')]))

    expect(watch.ownCostume()).toBeNull()
  })

  it('stands still while it may not walk, and once found', () => {
    const { watch, sent } = watching()
    watch.letWalk(false)
    watch.advance(200, RIGHT)
    watch.letWalk(true)
    watch.viewSays(asAnna({ phase: 'seeking', figures: [figure('Anna', { found: true })] }))
    watch.advance(200, RIGHT)

    expect(sent).toEqual([])
  })

  it('shows the seekers only what is in the light', () => {
    const { watch } = watching(hideAndSeekView({ me: 'Carla' }))
    expect(names(watch)).toEqual([])
    expect(watch.things()).toHaveLength(2)

    watch.viewSays(hideAndSeekView({ phase: 'seeking', me: 'Carla', figures: SEEKERS, things: [] }))
    const barrel: Thing = { kind: 'BARREL', x: 640, y: 440 }
    watch.movementSays(lit(SEEKERS, [barrel]))

    expect(names(watch)).toEqual(['Carla', 'Dennis'])
    expect(watch.things()).toEqual([barrel])
    expect(watch.isDark()).toBe(true)
  })

  it('shows the hiders their team from its own report and the seekers from the other', () => {
    const { watch } = watching(asAnna({ phase: 'seeking' }))

    watch.movementSays(hidden([figure('Anna'), figure('Ben', { costume: 'HAY' })]))
    watch.movementSays(lit([...SEEKERS, figure('Ben')]))

    expect(names(watch)).toEqual(['Carla', 'Dennis', 'Anna', 'Ben'])
    expect(watch.things()).toHaveLength(2)
    expect(watch.nearestSeeker(150)).toBe('Carla')
    expect(watch.nearestSeeker(100)).toBeUndefined()
  })

  it('begins the second half where the server puts the figure', () => {
    const { watch, sent } = watching()
    watch.advance(100, RIGHT)

    watch.viewSays(
      hideAndSeekView({
        half: 2,
        phase: 'seeking',
        hiders: 'BLUE',
        me: 'Anna',
        figures: [figure('Anna', { seeks: true, x: 688 })],
      }),
    )
    expect(watch.figures()[0].x).toBe(688)
    watch.advance(50, RIGHT)

    expect(sent.at(-1)).toBe('walk 2 1 100 0')
  })

  it('shows everyone where they were once the light is on', () => {
    const { watch } = watching(asAnna({ phase: 'seeking' }))
    const all = [figure('Anna', { costume: 'BUSH', found: true, x: 300 }), ...SEEKERS]

    watch.viewSays(asAnna({ phase: 'reveal', figures: all }))

    expect(watch.figures()).toEqual(all)
    expect(watch.isDark()).toBe(false)
  })
})
