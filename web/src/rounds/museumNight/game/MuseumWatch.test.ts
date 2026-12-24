import type { MuseumNightView } from '@/generated/messages'
import { DENNIS, figure, museumNightView, sneaking } from '../fixtures'
import { MuseumWatch } from './MuseumWatch'

const UP = { x: 0, y: -100 }

function watching(view: MuseumNightView) {
  const send = vi.fn()
  let now = 1000
  const watch = new MuseumWatch(view, send, () => now)
  watch.letWalk(true)
  return { watch, send, later: (millis: number) => (now += millis) }
}

const names = (watch: MuseumWatch) => watch.figures().map(({ nickname }) => nickname)

it('walks at once and tells the server every step', () => {
  const { watch, send } = watching(sneaking())

  watch.advance(100, UP)

  expect(send.mock.calls).toEqual([['walk 1 1 0 -100'], ['walk 1 2 0 -100']])
  expect(watch.mine()!.y).toBeLessThan(462)
})

it('is slower with a picture', () => {
  const light = watching(sneaking()).watch
  const loaded = watching(sneaking({}, { carries: 1 })).watch

  light.advance(1000, UP)
  loaded.advance(1000, UP)

  expect(loaded.mine()!.y).toBeGreaterThan(light.mine()!.y)
})

it('does not walk before the start, while it is out or during a pause', () => {
  const ready = watching(sneaking({ phase: 'ready' }))
  const out = watching(sneaking({}, { out: true }))
  const paused = watching(sneaking())
  paused.watch.letWalk(false)

  for (const { watch, send } of [ready, out, paused]) {
    watch.advance(500, UP)
    expect(send).not.toHaveBeenCalled()
  }
})

it('starts again where the server says after being caught', () => {
  const { watch } = watching(sneaking())
  watch.advance(500, UP)

  watch.movementSays({
    type: 'sneakersMoved',
    time: 50,
    figures: [figure('Anna', { x: 601, step: 4, out: true })],
  })
  watch.movementSays({
    type: 'sneakersMoved',
    time: 100,
    figures: [figure('Anna', { x: 601, step: 4 })],
  })

  expect(watch.mine()).toMatchObject({ x: 601, y: 462, out: false })
})

it('shows the watching team only who the server sent as seen', () => {
  const { watch, later } = watching(museumNightView({ me: 'Dennis', role: 'GUARD' }))
  expect(names(watch)).toEqual(['Dennis'])

  watch.movementSays({
    type: 'museumSeen',
    time: 50,
    figures: [DENNIS, figure('Anna', { onCamera: true })],
    cameras: [],
  })
  later(200)

  expect(names(watch)).toEqual(['Dennis', 'Anna'])
})

it('shows the sneakers their whole team and the guards, nobody twice', () => {
  const { watch, later } = watching(sneaking())
  const lit = figure('Anna', { lit: 10 })
  watch.movementSays({ type: 'museumSeen', time: 50, figures: [DENNIS, lit], cameras: [] })
  watch.movementSays({ type: 'sneakersMoved', time: 50, figures: [lit, figure('Ben')] })
  later(200)

  expect(names(watch)).toEqual(['Dennis', 'Anna', 'Ben'])
})

it('knows when a picture hangs within reach', () => {
  const inFront = { x: 85, y: 262 }
  const { watch } = watching(sneaking({ places: [13] }, inFront))
  expect(watch.isAtAPicture()).toBe(true)

  watch.viewSays(sneaking({ places: [13], empty: [13] }, inFront))

  expect(watch.isAtAPicture()).toBe(false)
})

it('names who stands in the picture of the own camera', () => {
  const inThePicture = [DENNIS, figure('Anna', { x: 320, y: 110, onCamera: true })]
  const view = museumNightView({ me: 'Carla', role: 'CAMERA', figures: inThePicture })
  const { watch } = watching(view)
  expect(watch.inTheOwnPicture()).toBe('Anna')

  watch.viewSays({ ...view, dark: true })

  expect(watch.inTheOwnPicture()).toBeUndefined()
})
