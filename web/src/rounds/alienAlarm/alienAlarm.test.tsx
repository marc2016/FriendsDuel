import { act as actNow, fireEvent, render, screen } from '@testing-library/react'
import { tellMovement } from '@/connection/movements'
import type { AlienAlarmView } from '@/generated/messages'
import { avatarCues, sounds } from './alienAlarm'
import { AlienAlarmPhoneView } from './AlienAlarmPhoneView'
import { AlienAlarmSettingsFields } from './AlienAlarmSettingsFields'
import { AlienAlarmSpectatorView } from './AlienAlarmSpectatorView'
import { summary } from './alienAlarmText'
import { alarmPicture, alienAlarmView, defender } from './fixtures'

const { startAlarm } = vi.hoisted(() => ({
  startAlarm: vi.fn(() => ({ shockWave: vi.fn(), stop: vi.fn() })),
}))
vi.mock('./game/AlarmGame', () => ({ startAlarm }))

async function onPhone(view: AlienAlarmView, allowed = true) {
  const act = vi.fn()
  await actNow(async () => {
    render(
      <AlienAlarmPhoneView content={view} allowedActions={allowed ? ['SUGGEST'] : []} act={act} />,
    )
  })
  const field = screen.getByRole('img', { name: 'Die Raumstation auf dem Mond' })
  field.firstElementChild!.getBoundingClientRect = () => new DOMRect(0, 0, 480, 360)
  return { act, field }
}

const RESULT = { defenders: 'RED' as const, left: 60, points: { RED: 6, BLUE: 4 } }

describe('the alien alarm', () => {
  it('sums up its settings', () => {
    expect(summary({ seconds: 90, points: 10 })).toBe('90 s je Hälfte · 10 Punkte je Hälfte')
  })

  it('offers the time and the points as settings', () => {
    const onChange = vi.fn()
    render(
      <AlienAlarmSettingsFields
        settings={{ seconds: 90, points: 10 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Zeit je Hälfte (Sekunden)'), {
      target: { value: '60' },
    })

    expect(onChange).toHaveBeenCalledWith({ seconds: 60, points: 10 })
  })

  it('lets an attacker choose an alien and send it with a tap on the field', async () => {
    const { act, field } = await onPhone(alienAlarmView({ me: 'Carla' }))
    expect(screen.getByText('Tippe auf deinen Rand')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Glibber/ }))
    fireEvent.pointerDown(field, { clientX: 200, clientY: 40 })
    fireEvent.keyDown(window, { key: '1' })
    fireEvent.pointerDown(field, { clientX: 100, clientY: 40 })

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { text: 'send 1 GLIBBER 200' }],
      ['SUGGEST', { text: 'send 1 KRABBLER 100' }],
    ])
    expect(screen.queryByRole('button', { name: 'Laser' })).not.toBeInTheDocument()
  })

  it('shows the crystals of an attacker and says how many are missing', async () => {
    const { act, field } = await onPhone(alienAlarmView({ me: 'Carla' }))
    expect(screen.getByRole('meter', { name: 'Kristalle' })).toHaveTextContent('15')

    fireEvent.click(screen.getByRole('button', { name: /^Königin/ }))
    expect(screen.getByText('Königin: legt Krabbler')).toBeInTheDocument()
    fireEvent.pointerDown(field, { clientX: 200, clientY: 40 })

    expect(screen.getByText('Es fehlen 20 Kristalle.')).toBeInTheDocument()
    expect(act).not.toHaveBeenCalled()
  })

  it('uses a power at once, by button or key, if the crystals suffice', async () => {
    const { act } = await onPhone(alienAlarmView({ me: 'Carla' }))

    fireEvent.click(screen.getByRole('button', { name: /^Turbo/ }))
    fireEvent.keyDown(window, { key: '7' })
    fireEvent.keyDown(window, { key: '8' })

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { text: 'power 1 TURBO' }],
      ['SUGGEST', { text: 'power 1 TURBO' }],
    ])
    expect(screen.getByText('Es fehlen 3 Kristalle.')).toBeInTheDocument()
  })

  it('tells a defender that the laser is jammed', async () => {
    await onPhone(
      alienAlarmView({
        me: 'Anna',
        picture: alarmPicture({ defenders: [defender('Anna', { jammed: true })] }),
      }),
    )

    expect(screen.getByRole('button', { name: 'Gestört!' })).toBeInTheDocument()
  })

  it('lets a defender aim and fire on the field', async () => {
    const { act, field } = await onPhone(alienAlarmView({ me: 'Anna' }))

    fireEvent.pointerDown(field, { clientX: 292, clientY: 300 })
    fireEvent.pointerUp(field)

    expect(act.mock.calls.map(([, { text }]) => text)).toEqual([
      'aim 1 90 off',
      'aim 1 90 on',
      'aim 1 90 off',
    ])
    expect(screen.queryByRole('meter', { name: 'Kristalle' })).not.toBeInTheDocument()
  })

  it('fires with the button as long as it is held', async () => {
    const { act } = await onPhone(alienAlarmView({ me: 'Anna' }))

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Laser' }))
    fireEvent.pointerUp(screen.getByRole('button', { name: 'Laser' }))

    expect(act.mock.calls.map(([, { text }]) => text)).toEqual(['aim 1 0 on', 'aim 1 0 off'])
  })

  it('says when the laser is too hot', async () => {
    await onPhone(alienAlarmView({ me: 'Anna' }))

    tellMovement({
      type: 'aliensMoved',
      picture: alarmPicture({ defenders: [defender('Anna', { heat: 100, hot: true })] }),
    })

    expect(await screen.findByRole('button', { name: 'Zu heiß!' })).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Hitze des Lasers' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
  })

  it('takes no command while the evening is paused', async () => {
    const { act, field } = await onPhone(alienAlarmView({ me: 'Anna' }), false)

    fireEvent.pointerDown(field, { clientX: 292, clientY: 300 })

    expect(act).not.toHaveBeenCalled()
  })

  it('gives someone who only watches no controls', async () => {
    await onPhone(alienAlarmView())

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the result of a half on every device', async () => {
    const view = alienAlarmView({
      me: 'Anna',
      phase: 'result',
      picture: alarmPicture({ left: 60 }),
      results: [RESULT],
    })
    await onPhone(view)
    await actNow(async () => {
      render(<AlienAlarmSpectatorView content={view} />)
    })

    expect(screen.getAllByText('Die Station steht noch: 60 %')).toHaveLength(2)
    expect(screen.getAllByRole('region', { name: 'Ergebnis' })[1]).toHaveTextContent(
      '1. Hälfte: Rot rettet 60 % der StationRot +6Blau +4',
    )
    expect(screen.queryByRole('meter')).not.toBeInTheDocument()
  })

  it('says on the TV who defends', async () => {
    await actNow(async () => {
      render(<AlienAlarmSpectatorView content={alienAlarmView({ phase: 'ready' })} />)
    })

    expect(screen.getByText('Rot verteidigt · Blau schickt Aliens')).toBeInTheDocument()
  })

  it('shocks the defenders with a shock wave and sounds hits', () => {
    const wave = { type: 'shockWave', defenders: 'RED' } as const

    expect(avatarCues(wave)).toEqual([{ mood: 'shocked', team: 'RED' }])
    expect(avatarCues({ type: 'stationHit' })).toEqual([])
    expect(sounds(wave)).toHaveLength(5)
    expect(sounds({ type: 'stationHit' })).toHaveLength(2)
    expect(sounds({ type: 'powerUsed', power: 'TURBO' })).toHaveLength(3)
  })
})
