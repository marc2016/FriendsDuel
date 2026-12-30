import type { FieldPicture } from '@/looks/stage3d/fields'
import { hunter, sock, sockHuntView } from '../fixtures'
import { HuntWatch } from './HuntWatch'
import { startHunt } from './hunt3d'

type Field = {
  scenery: () => object
  picture: (size: { width: number; height: number }, millis: number) => FieldPicture
}

const { fields } = vi.hoisted(() => ({ fields: [] as Field[] }))

vi.mock('@/looks/stage3d/fields', () => ({
  startField3d: (field: Field) => {
    fields.push(field)
    return () => fields.pop()
  },
  tenth: (value: number) => Math.round(value * 10) / 10,
}))

const YARD = { width: 480, height: 360 }

function started(view = sockHuntView()) {
  const watch = new HuntWatch(view, () => {})
  const parent = document.createElement('div')
  Object.defineProperties(parent, {
    clientWidth: { value: 960 },
    clientHeight: { value: 360 },
  })
  return { watch, game: startHunt(parent, watch), field: fields.at(-1)! }
}

describe('the yard in 3D', () => {
  it('shows the socks, crosshairs and the whole yard', () => {
    const view = sockHuntView({ socks: [sock(0, { distance: 'NEAR' })] })
    const { watch, field } = started(view)
    vi.spyOn(watch, 'time').mockReturnValue(2500)

    const picture = field.picture(YARD, 16)

    expect(picture.windows).toEqual([{ seen: [240, 180, 360] }])
    expect(picture.socks).toEqual([
      expect.objectContaining({ x: 240, y: 120, scale: 3, plain: '#ff4a5e', leftwards: false }),
    ])
    expect(picture.crosshairs).toEqual([
      expect.objectContaining({ x: 240, y: 180, name: 'Anna', faint: false }),
      expect.objectContaining({ name: 'Carla' }),
    ])
  })

  it('spreads the yard on a wide screen and still finds the place of the rules', () => {
    const { game, field } = started(sockHuntView({ hunters: [hunter('Anna', { x: 480 })] }))
    const picture = field.picture({ width: 960, height: 360 }, 16)

    expect(field.scenery()).toMatchObject({ left: -192, right: 672 })
    expect(picture.crosshairs).toEqual([expect.objectContaining({ x: 672 })])
    expect(game.pointAt(480, 180)).toEqual({ x: 240, y: 180 })
    expect(game.pointAt(912, 180).x).toBeCloseTo(480)
  })

  it('hangs everything that was caught on the lines in the end', () => {
    const { field } = started(sockHuntView({ caught: [{ sock: 0, nickname: 'Anna' }] as never }))
    field.picture(YARD, 16)
    const before = field.scenery()
    expect(before).toHaveProperty('laundry.length', 5)

    const over = started(
      sockHuntView({ phase: 'result', caught: [{ sock: 0, nickname: 'Anna' }] as never }),
    )
    expect(over.field.picture(YARD, 16).caught).toEqual([
      expect.objectContaining({ x: 100, scale: 1, part: 0 }),
    ])
    expect(over.field.scenery()).toHaveProperty('laundry', [])
  })
})
