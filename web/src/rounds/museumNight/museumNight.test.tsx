import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { MuseumNightEffectUnion, MuseumNightView } from '@/generated/messages'
import { DENNIS, figure, museumNightView, sneaking } from './fixtures'
import { avatarCues, sounds } from './museumNight'
import { MuseumNightPhoneView } from './MuseumNightPhoneView'
import { MuseumNightSettingsFields } from './MuseumNightSettingsFields'
import { MuseumNightSpectatorView } from './MuseumNightSpectatorView'
import { newsText, summary } from './museumNightText'

const { startMuseum } = vi.hoisted(() => ({
  startMuseum: vi.fn(() => ({ show: vi.fn(), alarm: vi.fn(), measured: vi.fn(), stop: vi.fn() })),
}))
vi.mock('./game/MuseumGame', () => ({ startMuseum }))

const momentOf = (effect: MuseumNightEffectUnion) => ({
  id: 1,
  moment: { type: 'roundEffect' as const, roundType: 'museumNight', effect },
})

async function onPhone(
  view: MuseumNightView,
  allowed = true,
  effects: MuseumNightEffectUnion[] = [],
) {
  const act = vi.fn()
  await actNow(async () => {
    render(
      <ShowMomentsContext value={effects.map(momentOf)}>
        <MuseumNightPhoneView
          content={view}
          allowedActions={allowed ? ['SUGGEST'] : []}
          act={act}
        />
      </ShowMomentsContext>,
    )
  })
  return () => act.mock.calls.map(([, input]) => input.text)
}

const IN_FRONT = { x: 85, y: 262 }
const atTheCameras = (changes: Partial<MuseumNightView> = {}) =>
  museumNightView({ me: 'Carla', role: 'CAMERA', ...changes })
const RESULT = { sneakers: 'RED' as const, out: 3, total: 8, points: { RED: 4, BLUE: 6 } }

describe('the night in the museum', () => {
  it('sums up its settings', () => {
    expect(summary({ halfSeconds: 90, points: 10 })).toBe('90 s je Hälfte · 10 Punkte je Hälfte')
  })

  it('offers the time and the points as settings', () => {
    const onChange = vi.fn()
    render(
      <MuseumNightSettingsFields
        settings={{ halfSeconds: 90, points: 10 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Zeit je Hälfte (Sekunden)'), {
      target: { value: '60' },
    })

    expect(onChange).toHaveBeenCalledWith({ halfSeconds: 60, points: 10 })
  })

  it('takes a picture down for as long as the button or the space bar is held', async () => {
    const sent = await onPhone(sneaking({ places: [13] }, IN_FRONT))
    const button = screen.getByRole('button', { name: 'Abhängen' })

    fireEvent.pointerDown(button)
    fireEvent.pointerUp(button)
    fireEvent.keyDown(window, { key: ' ' })
    fireEvent.keyDown(window, { key: ' ', repeat: true })
    fireEvent.keyUp(window, { key: ' ' })

    expect(sent()).toEqual(['hang 1 on', 'hang 1 off', 'hang 1 on', 'hang 1 off'])
  })

  it('asks again while the button is held, because a late step may have stopped it', async () => {
    vi.useFakeTimers()
    try {
      const sent = await onPhone(sneaking({ places: [13] }, IN_FRONT))
      fireEvent.keyDown(window, { key: ' ' })
      await actNow(async () => vi.advanceTimersByTime(1_100))
      expect(sent()).toEqual(['hang 1 on', 'hang 1 on', 'hang 1 on'])

      fireEvent.keyUp(window, { key: ' ' })
      await actNow(async () => vi.advanceTimersByTime(1_100))
      expect(sent().slice(3)).toEqual(['hang 1 off'])
    } finally {
      vi.useRealTimers()
    }
  })

  it('has nothing to take down away from the pictures or with a full backpack', async () => {
    await onPhone(sneaking({ places: [13] }))
    expect(screen.getByRole('button', { name: 'Abhängen' })).toBeDisabled()

    await onPhone(sneaking({ places: [13] }, { ...IN_FRONT, carries: 2 }))
    expect(screen.getByRole('button', { name: 'Rucksack voll' })).toBeDisabled()
    expect(screen.getByText(/^In deinem Rucksack: 2 Bilder/)).toBeInTheDocument()
  })

  it('cuts the power once', async () => {
    const sent = await onPhone(sneaking())
    fireEvent.click(screen.getByRole('button', { name: 'Strom aus' }))
    expect(sent()).toEqual(['power 1'])

    await onPhone(sneaking({ powerCut: true }))
    expect(screen.getByRole('button', { name: 'Strom war schon aus' })).toBeDisabled()
  })

  it.each([
    [{ lit: 40 }, 'Raus aus dem Licht!'],
    [{ onCamera: true }, 'Die Kamera sieht dich!'],
    [{ out: true }, 'Erwischt! Gleich startest du neu am Ausgang.'],
  ])('warns a sneaker: %o', async (anna, text) => {
    await onPhone(sneaking({}, anna))
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('turns the own camera, raises the alarm and changes the camera', async () => {
    const sent = await onPhone(atTheCameras())
    const left = screen.getByRole('button', { name: 'Nach links drehen' })

    fireEvent.pointerDown(left)
    fireEvent.pointerUp(left)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyUp(window, { key: 'ArrowRight' })
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Alarm!' }))
    fireEvent.click(screen.getByRole('button', { name: 'Kam. 2' }))
    fireEvent.keyDown(window, { key: '3' })

    expect(sent()).toEqual([
      'turn 1 -1',
      'turn 1 0',
      'turn 1 1',
      'turn 1 0',
      'alarm 1',
      'camera 1 1',
      'camera 1 2',
    ])
    expect(screen.getByText('Kamera 1: Saal der Sonne')).toBeInTheDocument()
  })

  it('leaves a camera to the one who sits there', async () => {
    const cameras = [
      { number: 0, angle: 45, by: 'Carla' },
      { number: 1, angle: 135, by: 'Finn' },
    ]
    const sent = await onPhone(atTheCameras({ cameras }))

    fireEvent.keyDown(window, { key: '2' })

    expect(screen.getByRole('button', { name: 'Kam. 2' })).toBeDisabled()
    expect(sent()).toEqual([])
  })

  it('says who is in the picture of the camera, and nothing without power', async () => {
    const figures = [DENNIS, figure('Anna', { x: 320, y: 110, onCamera: true })]
    await onPhone(atTheCameras({ figures }))
    expect(screen.getByText('Da ist Anna!')).toBeInTheDocument()
  })

  it('has no camera controls during a power cut', async () => {
    await onPhone(atTheCameras({ dark: true }))

    expect(screen.getByText('Kein Strom! Gleich geht es weiter.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Alarm!' })).toBeDisabled()
  })

  it('sends nothing during a pause', async () => {
    const sent = await onPhone(sneaking({ places: [13] }, IN_FRONT), false)

    fireEvent.keyDown(window, { key: ' ' })

    expect(sent()).toEqual([])
  })

  it('leads a guard to the alarm', async () => {
    const raised = {
      type: 'alarmRaised' as const,
      by: 'Carla',
      room: 'Saal der Sonne',
      x: 320,
      y: 110,
    }
    await onPhone(museumNightView({ me: 'Dennis', role: 'GUARD' }), true, [raised])

    expect(screen.getByText('Alarm im Saal der Sonne!')).toBeInTheDocument()
    expect(startMuseum).toHaveBeenCalled()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the pictures and everybody it knows on the small plan', async () => {
    await onPhone(sneaking({ places: [0, 2, 5], empty: [2] }))
    const plan = within(screen.getByRole('img', { name: 'Kleiner Plan' }))

    expect(plan.getAllByTestId('plan-picture')).toHaveLength(2)
    expect(plan.getAllByTestId('plan-gone')).toHaveLength(1)
    expect(plan.getAllByTestId('plan-dot')).toHaveLength(3)
  })

  it('shows on the TV what is out and what the halves brought', async () => {
    let page!: ReturnType<typeof render>
    await actNow(async () => {
      page = render(<MuseumNightSpectatorView content={museumNightView({ out: 2 })} />)
    })
    expect(screen.getByText('2 von 8 Bildern sind draußen')).toBeInTheDocument()

    page.rerender(
      <MuseumNightSpectatorView
        content={museumNightView({ phase: 'result', out: 3, results: [RESULT] })}
      />,
    )

    expect(
      within(screen.getByRole('region', { name: 'Ergebnis' })).getByText(
        '1. Hälfte: Rot holt 3 von 8',
      ),
    ).toBeInTheDocument()
  })

  it('has words, moods and sounds for what happens', () => {
    const caught = { type: 'sneakerCaught' as const, player: 'Anna', by: 'Dennis' }

    expect(newsText(caught)).toBe('Dennis erwischt Anna!')
    expect(newsText({ type: 'picturesOut', player: 'Anna', pictures: 1 })).toBe(
      'Anna bringt ein Bild hinaus!',
    )
    expect(newsText({ type: 'picturesOut', player: 'Anna', pictures: 2 })).toBe(
      'Anna bringt 2 Bilder hinaus!',
    )
    expect(avatarCues(caught)).toEqual([{ mood: 'shocked', player: 'Anna' }])
    expect(sounds(caught)).toHaveLength(2)
    expect(sounds({ type: 'sneakersMoved', time: 0, figures: [] })).toBeUndefined()
  })
})
