import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { tellMovement } from '@/connection/movements'
import type { PixelRaceView, RacePicture } from '@/generated/messages'
import { carAt, pixelRaceView, racePicture } from './fixtures'
import { avatarCues, sounds } from './pixelRace'
import { PixelRacePhoneView } from './PixelRacePhoneView'
import { PixelRaceSettingsFields } from './PixelRaceSettingsFields'
import { PixelRaceSpectatorView } from './PixelRaceSpectatorView'
import { lapsLeftText, leadersText, summary } from './pixelRaceText'

const { startRace } = vi.hoisted(() => ({ startRace: vi.fn(() => ({ stop: vi.fn() })) }))
vi.mock('./race/RaceGame', () => ({ startRace }))

async function onPhone(view: PixelRaceView, allowed = true) {
  const act = vi.fn()
  await actNow(async () => {
    render(
      <PixelRacePhoneView content={view} allowedActions={allowed ? ['SUGGEST'] : []} act={act} />,
    )
  })
  return act
}

async function onTv(view: PixelRaceView, signalAt: number | null = null) {
  await actNow(async () => {
    render(<PixelRaceSpectatorView content={view} signalAt={signalAt} />)
  })
}

function moved(picture: Partial<RacePicture>) {
  actNow(() => {
    tellMovement({ type: 'carsMoved', picture: racePicture(picture) })
    vi.advanceTimersByTime(200)
  })
}

const WITH_OIL = racePicture({
  cars: [carAt(0, 60, { extra: 'OEL' }), carAt(1, 50), carAt(2, 40)],
})

describe('the pixel race', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sums up its settings', () => {
    expect(summary({ laps: 3, track: null })).toBe('3 Runden · zufällige Strecke')
    expect(summary({ laps: 1, track: 'SCHNEE' })).toBe('1 Runde · Schneepass')
  })

  it('names the leaders, however many there are', () => {
    expect(leadersText(['Anna', 'Ben', 'Carla'])).toBe('Anna führt vor Ben und Carla')
    expect(leadersText(['Anna'])).toBe('Anna führt')
  })

  it('counts the laps down to the last one', () => {
    expect(lapsLeftText(2, 3)).toBe('Noch 2 Runden')
    expect(lapsLeftText(3, 3)).toBe('Letzte Runde!')
  })

  it('offers the laps and the track as settings', () => {
    const onChange = vi.fn()
    render(
      <PixelRaceSettingsFields
        settings={{ laps: 3, track: null }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Rennrunden'), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText('Strecke'), { target: { value: 'WUESTE' } })

    expect(onChange.mock.calls).toEqual([
      [{ laps: 5, track: null }],
      [{ laps: 3, track: 'WUESTE' }],
    ])
  })

  it('steers on the phone as long as a button is held', async () => {
    const act = await onPhone(pixelRaceView({ me: 'Anna' }))
    const left = screen.getByRole('button', { name: 'Nach links lenken' })

    fireEvent.pointerDown(left)
    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', {
      text: expect.stringMatching(/^steer \d+ -1$/) as string,
    })
    fireEvent.pointerUp(left)

    expect(act).toHaveBeenLastCalledWith('SUGGEST', {
      text: expect.stringMatching(/^steer \d+ 0$/) as string,
    })
  })

  it('steers with the arrow keys and uses the extra with the space bar', async () => {
    const act = await onPhone(pixelRaceView({ me: 'Anna', picture: WITH_OIL }))

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: 'ArrowRight', repeat: true })
    fireEvent.keyDown(window, { key: ' ' })
    fireEvent.keyDown(window, { key: ' ', repeat: true })

    expect(act.mock.calls.map(([, input]) => (input as { text: string }).text)).toEqual([
      expect.stringMatching(/^steer \d+ 1$/),
      'use',
    ])
  })

  it('shows the extra as soon as the car has one', async () => {
    const act = await onPhone(pixelRaceView({ me: 'Anna' }))
    expect(screen.getByRole('button', { name: 'Hol dir eine Kiste!' })).toBeDisabled()

    moved(WITH_OIL)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Öl' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'use' })
  })

  it('shows the own place and lap and warns of the wrong way', async () => {
    await onPhone(pixelRaceView({ me: 'Ben' }))
    expect(screen.getByText('Platz 3')).toBeInTheDocument()
    expect(screen.getByText('Noch 3 Runden')).toBeInTheDocument()

    moved({ cars: [carAt(2, 40, { heading: carAt(2, 40).heading + 3, place: 1 })] })

    expect(screen.getByText('Falsche Richtung!')).toBeInTheDocument()
    expect(screen.getByText('Platz 1')).toBeInTheDocument()
  })

  it('takes the controls away in the finish and shows the whole track', async () => {
    await onPhone(pixelRaceView({ me: 'Anna' }))
    expect(screen.getByRole('img', { name: 'Die Strecke um dein Auto' })).toBeInTheDocument()

    await actNow(async () => {
      tellMovement({
        type: 'carsMoved',
        picture: racePicture({ cars: [carAt(0, 60, { finished: true }), carAt(1, 50)] }),
      })
      vi.advanceTimersByTime(200)
    })

    expect(screen.getByText('Im Ziel! Platz 1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nach links lenken' })).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Die Rennstrecke' })).toBeInTheDocument()
  })

  it('shows who joined late the whole track without controls', async () => {
    await onPhone(pixelRaceView(), false)

    expect(screen.getByRole('img', { name: 'Die Rennstrecke' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('counts the traffic light down on the TV', async () => {
    await onTv(pixelRaceView({ phase: 'ready' }), Date.now() + 2_500)
    actNow(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.getByRole('status')).toHaveTextContent('3')

    actNow(() => {
      vi.advanceTimersByTime(1_500)
    })

    expect(screen.getByRole('status')).toHaveTextContent('1')
    expect(screen.getByText('Gleich geht es los!')).toBeInTheDocument()
  })

  it('tells on the TV who leads', async () => {
    await onTv(pixelRaceView())

    expect(screen.getByText('Anna führt vor Carla und Ben')).toBeInTheDocument()
    expect(screen.getByText('Noch 3 Runden')).toBeInTheDocument()
    expect(screen.getByText('Waldsee')).toBeInTheDocument()
  })

  it('shows every place and the average of the teams at the end', async () => {
    const picture = racePicture({
      cars: [carAt(0, 60, { finished: true }), carAt(1, 50), carAt(2, 40)],
    })
    await onTv(pixelRaceView({ phase: 'result', picture, points: { RED: 2, BLUE: 2 } }))

    expect(screen.getByText('Anna gewinnt das Rennen!')).toBeInTheDocument()
    const result = screen.getByRole('region', { name: 'Ergebnis' })
    expect(
      within(result)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['1.Anna3', '2.Carlaunterwegs2', '3.Benunterwegs1'])
    expect(result).toHaveTextContent('Rot 2 Punkte')
    expect(result).toHaveTextContent('Blau 2 Punkte')
  })

  it('shocks whoever drives into a trap, unless a bubble bursts', () => {
    const hit = { type: 'carHit' as const, nickname: 'Ben', trap: 'OEL' as const, shielded: false }

    expect(avatarCues(hit)).toEqual([{ mood: 'shocked', player: 'Ben' }])
    expect(avatarCues({ ...hit, shielded: true })).toEqual([])
  })

  it('has a sound for every show moment and none for the driving', () => {
    expect(sounds({ type: 'raceStarted' })).toHaveLength(1)
    expect(sounds({ type: 'carFinished', nickname: 'Ben', place: 1 })).toHaveLength(3)
    expect(sounds({ type: 'extraUsed', nickname: 'Ben', extra: 'TURBO' })).toHaveLength(4)
    expect(sounds({ type: 'carsMoved', picture: racePicture() })).toBeUndefined()
  })
})
