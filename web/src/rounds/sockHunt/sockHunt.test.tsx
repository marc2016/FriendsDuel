import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { tellMovement } from '@/connection/movements'
import type { SockHuntView } from '@/generated/messages'
import { PlaySoundContext } from '@/sound/playSound'
import { hunter, sockHuntView } from './fixtures'
import { avatarCues, sounds } from './sockHunt'
import { SockHuntPhoneView } from './SockHuntPhoneView'
import { SockHuntSettingsFields } from './SockHuntSettingsFields'
import { SockHuntSpectatorView } from './SockHuntSpectatorView'
import { catchText, ranked, resultText, summary } from './sockHuntText'

const { startHunt, lookAround } = vi.hoisted(() => {
  const lookAround = vi.fn()
  return {
    lookAround,
    startHunt: vi.fn(() => ({
      pointAt: (x: number, y: number) => ({ x, y }),
      lookAround,
      stop: vi.fn(),
    })),
  }
})
vi.mock('./game/HuntGame', () => ({ startHunt }))

const FIELD = 'Der Hinterhof mit den fliegenden Socken'

function onAWideScreen(wide: boolean) {
  vi.stubGlobal('matchMedia', () => ({
    matches: wide,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

async function played(view: SockHuntView, allowed = true) {
  const act = vi.fn()
  await actNow(async () => {
    render(
      <SockHuntPhoneView
        content={view}
        allowedActions={allowed ? ['SUGGEST'] : []}
        act={act}
        signalAt={Date.now() - 2500}
      />,
    )
  })
  const throwsMade = () =>
    act.mock.calls.filter(([, input]) => input.text.startsWith('throw')).map(([, input]) => input)
  return { act, throwsMade, field: screen.getByRole('img', { name: FIELD }) }
}

const MINE = sockHuntView({ me: 'Anna' })
const RESULT = sockHuntView({
  phase: 'result',
  me: 'Eva',
  hunters: [
    hunter('Anna', { points: 12, socks: 7, pairs: 1 }),
    hunter('Ben', { points: 9, socks: 5 }),
    hunter('Eva', { points: 1, socks: 1 }),
    hunter('Carla', { team: 'BLUE', points: 20, socks: 11, pairs: 3 }),
  ],
  roundPoints: { RED: 3, BLUE: 7 },
})

afterEach(() => {
  vi.unstubAllGlobals()
  lookAround.mockClear()
})

describe('the sock hunt', () => {
  it('puts settings, catches and results into words', () => {
    expect(summary({ seconds: 90, points: 10 })).toBe('90 s · 10 Punkte')
    expect(catchText(hunter('Anna', { socks: 1 }))).toBe('1 Socke')
    expect(catchText(hunter('Anna', { socks: 4, pairs: 1 }))).toBe('4 Socken, 1 Paar')
    expect(resultText({ RED: 5, BLUE: 5 })).toBe('Unentschieden!')
    expect(ranked(RESULT.hunters).map(({ nickname }) => nickname)).toEqual([
      'Carla',
      'Anna',
      'Ben',
      'Eva',
    ])
  })

  it('offers the time and the points as settings', () => {
    const onChange = vi.fn()
    render(
      <SockHuntSettingsFields
        settings={{ seconds: 90, points: 10 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Zeit (Sekunden)'), { target: { value: '60' } })

    expect(onChange).toHaveBeenCalledWith({ seconds: 60, points: 10 })
  })

  it('throws with the button on a phone and counts the pegs', async () => {
    onAWideScreen(false)
    const { throwsMade } = await played(MINE)
    expect(screen.getByRole('img', { name: 'Klammern: 5' })).toBeInTheDocument()

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Werfen!' }))

    expect(throwsMade()).toEqual([{ text: 'throw 240 180', durationMillis: expect.any(Number) }])
    expect(await screen.findByRole('img', { name: 'Klammern: 4' })).toBeInTheDocument()
  })

  it('throws where a finger taps and looks around where it slides', async () => {
    onAWideScreen(false)
    const { throwsMade, field } = await played(MINE)

    fireEvent.pointerDown(field, { clientX: 100, clientY: 50 })
    fireEvent.pointerUp(field)
    fireEvent.pointerDown(field, { clientX: 100, clientY: 50 })
    fireEvent.pointerMove(field, { clientX: 130, clientY: 50 })
    fireEvent.pointerUp(field)

    expect(throwsMade().map(({ text }) => text)).toEqual(['throw 100 50'])
    expect(lookAround).toHaveBeenCalledWith(30, 0)
  })

  it('throws with a click on a large screen and reloads with the right button or a key', async () => {
    onAWideScreen(true)
    const { act, throwsMade, field } = await played(MINE)

    fireEvent.pointerDown(field, { clientX: 300, clientY: 120, button: 0 })
    fireEvent.pointerDown(field, { clientX: 300, clientY: 120, button: 2 })

    expect(throwsMade().map(({ text }) => text)).toEqual(['throw 300 120'])
    expect(act).toHaveBeenLastCalledWith('SUGGEST', {
      text: 'reload',
      durationMillis: expect.any(Number),
    })
    expect(startHunt).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), false)
  })

  it('says what a throw brought', async () => {
    onAWideScreen(false)
    await played(MINE)
    tellMovement({
      type: 'pegThrown',
      nickname: 'Anna',
      team: 'RED',
      x: 1,
      y: 1,
      time: 2500,
      sock: 0,
      points: 5,
      pair: true,
    })
    expect(await screen.findByText('Ein Paar! +5')).toBeInTheDocument()
  })

  it('offers no controls while paused or to who does not take part', async () => {
    onAWideScreen(false)
    await played(MINE, false)
    expect(screen.getByRole('button', { name: 'Werfen!' })).toBeDisabled()
  })

  it('shows the best three and the own place in the end', async () => {
    onAWideScreen(false)
    await played(RESULT)

    const result = within(screen.getByRole('region', { name: 'Ergebnis' }))
    expect(result.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      '1. Carla · 11 Socken, 3 Paare20 Punkte',
      '2. Anna · 7 Socken, 1 Paar12 Punkte',
      '3. Ben · 5 Socken9 Punkte',
      '4. Eva · 1 Socke1 Punkt',
    ])
    expect(result.getByText('Blau +7')).toBeInTheDocument()
    expect(screen.getByText('Team Blau hat die bessere Wäsche!')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows both teams on the TV and plops for a plain sock', async () => {
    const play = vi.fn()
    await actNow(async () => {
      render(
        <PlaySoundContext value={play}>
          <SockHuntSpectatorView content={sockHuntView()} signalAt={Date.now() - 2500} />
        </PlaySoundContext>,
      )
    })
    const thrown = { type: 'pegThrown', nickname: 'Carla', team: 'BLUE', x: 1, y: 1 } as const

    tellMovement({ ...thrown, time: 2500, sock: 0, points: 2, pair: false })
    tellMovement({ ...thrown, time: 2600, sock: null, points: 0, pair: false })

    expect(await screen.findByText('Blau 2')).toBeInTheDocument()
    expect(play.mock.calls).toEqual([['plop']])
  })

  it('shocks who wakes the cat and has sounds for the special moments', () => {
    expect(avatarCues({ type: 'catWoken', nickname: 'Anna', team: 'RED' })).toEqual([
      { mood: 'shocked', player: 'Anna' },
    ])
    expect(avatarCues({ type: 'goldCaught', nickname: 'Anna', team: 'RED' })).toEqual([])
    for (const type of ['pairCaught', 'goldCaught', 'catWoken'] as const) {
      expect(sounds({ type, nickname: 'Anna', team: 'RED' })).not.toHaveLength(0)
    }
    expect(sounds({ type: 'aimsMoved', aims: [] })).toBeUndefined()
  })
})
