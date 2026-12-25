import type { AlarmPicture } from '@/generated/messages'
import { alarmPicture, alien, alienAlarmView, defender } from '../fixtures'
import { AlarmWatch } from './AlarmWatch'

function watching(me: string, view = alienAlarmView({ me })) {
  let now = 1000
  const send = vi.fn()
  const watch = new AlarmWatch(view, send, () => now)
  watch.letAct(true)
  return {
    watch,
    send,
    after: (millis: number) => {
      now += millis
      watch.advance()
    },
    says: (picture: Partial<AlarmPicture>) =>
      watch.movementSays({ type: 'aliensMoved', picture: alarmPicture(picture) }),
  }
}

describe('the own aim', () => {
  it('shows at once and goes to the server when the trigger is held and let go', () => {
    const { watch, send } = watching('Anna')

    watch.aimAt({ x: 292, y: 300 })
    watch.hold()

    expect(watch.defenders()[0]).toMatchObject({ angle: 90, shoots: true })
    watch.release()
    expect(send.mock.calls).toEqual([['aim 1 90 off'], ['aim 1 90 on'], ['aim 1 90 off']])
  })

  it('follows the stick as it looks on a field that is spread over the width', () => {
    const { watch, send } = watching('Anna')

    watch.isSpread(1.5)
    watch.steer({ x: 0.6, y: 0.4 })

    expect(send.mock.calls).toEqual([['aim 1 45 off']])
  })

  it('goes to the server at most every 100 ms, the last one always', () => {
    const { watch, send, after } = watching('Anna')

    watch.aimAt({ x: 292, y: 300 })
    watch.aimAt({ x: 292, y: 100 })
    watch.aimAt({ x: 200, y: 187 })
    expect(send).toHaveBeenCalledTimes(1)
    after(100)
    after(100)

    expect(send.mock.calls).toEqual([['aim 1 90 off'], ['aim 1 180 off']])
  })

  it('does not fire while the laser is too hot', () => {
    const { watch, says } = watching('Anna')
    watch.hold()

    says({ defenders: [defender('Anna', { hot: true })] })

    expect(watch.defenders()[0].shoots).toBe(false)
  })

  it('does not fire while the laser is jammed', () => {
    const { watch, says } = watching('Anna')
    watch.hold()

    says({ defenders: [defender('Anna', { jammed: true })] })

    expect(watch.defenders()[0].shoots).toBe(false)
  })

  it('stops with a pause and starts anew in the next half', () => {
    const { watch, send } = watching('Anna')
    watch.hold()
    watch.letAct(false)
    watch.hold()
    watch.aimAt({ x: 292, y: 300 })
    expect(send.mock.calls).toEqual([['aim 1 0 on'], ['aim 1 0 off']])

    watch.viewSays(alienAlarmView({ me: 'Anna', half: 2, defenders: 'BLUE' }))
    watch.letAct(true)

    expect(watch.defenders()[0].shoots).toBe(false)
  })
})

describe('the aliens', () => {
  it('come from the nearest place of the own side only', () => {
    const { watch, send } = watching('Carla')

    watch.sendAlien('GLIBBER', { x: 200, y: 30 })

    expect(send).toHaveBeenCalledExactlyOnceWith('send 1 GLIBBER 200')
  })

  it('cannot be sent by a defender or a spectator', () => {
    const { watch, send } = watching('Anna')

    watch.sendAlien('GLIBBER', { x: 200, y: 30 })

    expect(send).not.toHaveBeenCalled()
  })

  it('burst only when the picture they belong to is shown', () => {
    const { watch, says, after } = watching('Anna')
    const burst = { id: 1, colour: 0, x: 300, y: 200, arrived: false }
    says({ time: 5000, aliens: [alien(1)] })
    after(100)
    says({ time: 5100, bursts: [burst] })

    expect(watch.takeBursts()).toEqual([])
    after(400)
    expect(watch.takeBursts()).toEqual([burst])
    expect(watch.takeBursts()).toEqual([])
  })

  it('are clear only for their own team while they are hidden', () => {
    expect(watching('Carla').watch.seesGhosts()).toBe(true)
    expect(watching('Anna').watch.seesGhosts()).toBe(false)
    expect(new AlarmWatch(alienAlarmView()).seesGhosts()).toBe(false)
  })

  it('leave the field with the half', () => {
    const { watch, says } = watching('Anna')
    says({ time: 5000, aliens: [alien(1)] })
    expect(watch.aliens()).toHaveLength(1)

    watch.viewSays(alienAlarmView({ me: 'Anna', phase: 'result' }))

    expect(watch.aliens()).toEqual([])
  })
})
