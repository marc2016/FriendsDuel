import { act, createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { BlindStopwatchSettings, BlindStopwatchView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, type Act, type SignalAt } from '@/rounds/roundTypes'
import { avatarCues, blindStopwatch } from './blindStopwatch'
import { bestLine, deviationText, secondsText, summary } from './blindStopwatchText'
import { onLargeScreen } from '@/test/largeScreen'
import { RUNNING, SHOWING } from './fixtures'

const DEFAULTS: BlindStopwatchSettings = { rounds: 3, target: 'TEN', points: 15 }

describe('the blind stopwatch', () => {
  it('is a known round type with its own button', () => {
    expect(ROUND_TYPE_BLOCKS.blindStopwatch).toBe(blindStopwatch)
    expect(blindStopwatch.ownBuzzer).toBe(true)
  })

  it('sums up its settings', () => {
    expect(summary(DEFAULTS)).toBe('3 Durchgänge · Ziel 10 s · 15 Punkte')
    expect(summary({ rounds: 5, target: 'CHANGING', points: 20 })).toBe(
      '5 Durchgänge · Ziel wechselnd · 20 Punkte',
    )
    expect(summary({ rounds: 1, target: 'TEN', points: 1 })).toBe(
      '1 Durchgang · Ziel 10 s · 1 Punkt',
    )
  })

  it('writes times and deviations in hundredths with a comma and a sign', () => {
    expect(secondsText(994)).toBe('9,94')
    expect(secondsText(5)).toBe('0,05')
    expect(deviationText(-6)).toBe('−0,06')
    expect(deviationText(105)).toBe('+1,05')
  })

  it('names the best and the points, also on a tie and without any stop', () => {
    expect(bestLine(SHOWING.result!)).toBe('Bester: Dirk · Team Blau +15')
    const tie = {
      ...SHOWING.result!,
      ranking: SHOWING.result!.ranking.map((ranked) => ({
        ...ranked,
        best: ranked.nickname === 'Dirk' || ranked.nickname === 'Anna',
      })),
      winners: ['RED', 'BLUE'] as const,
      points: { RED: 15, BLUE: 15 },
    }
    expect(bestLine({ ...tie, winners: [...tie.winners] })).toBe(
      'Beste: Dirk und Anna · Team Rot +15 und Team Blau +15',
    )
    expect(
      bestLine({
        ...SHOWING.result!,
        ranking: SHOWING.result!.ranking.map((r) => ({ ...r, best: false })),
        winners: [],
        points: {},
      }),
    ).toBe('Niemand hat gestoppt – keine Punkte.')
  })

  it('saddens the team without points at the reveal', () => {
    expect(avatarCues({ type: 'revealed', best: ['Dirk'], winningTeams: ['BLUE'] })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(avatarCues({ type: 'revealed', best: [], winningTeams: [] })).toHaveLength(2)
  })

  it('lets the host set heats, target and points', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <blindStopwatch.SettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry-0"
        choices={null}
      />,
    )

    expect(screen.getByLabelText('Durchgänge')).toHaveAttribute('max', '5')
    await user.selectOptions(screen.getByLabelText('Ziel'), 'CHANGING')

    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, target: 'CHANGING' })
  })
})

describe('a heat of the blind stopwatch', () => {
  const START = 1_000_000

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'Date',
        'performance',
        'requestAnimationFrame',
        'cancelAnimationFrame',
      ],
    })
    vi.setSystemTime(START)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function advance(millis: number) {
    act(() => {
      vi.advanceTimersByTime(millis)
    })
  }

  function button() {
    return screen.getByRole('button', { name: /^Stoppknopf/ })
  }

  function clock() {
    return screen.getByLabelText('Uhr')
  }

  /** Touches the button now, with the moment of the touch as the browser stamps it. */
  function touch() {
    const event = createEvent.pointerDown(button())
    Object.defineProperty(event, 'timeStamp', { value: performance.now() })
    fireEvent(button(), event)
  }

  function renderPhone(
    view: BlindStopwatchView = RUNNING,
    signalAt: SignalAt = Date.now() + 3_000,
    onAct = vi.fn<Act>(),
  ) {
    const phone = (shown: BlindStopwatchView, at: SignalAt) => (
      <blindStopwatch.PhoneView
        content={shown}
        allowedActions={['BUZZ']}
        act={onAct}
        signalAt={at}
      />
    )
    const page = render(phone(view, signalAt))
    return {
      onAct,
      rerender: (shown: BlindStopwatchView, at: SignalAt) => page.rerender(phone(shown, at)),
    }
  }

  function measured(onAct: ReturnType<typeof vi.fn<Act>>) {
    return (onAct.mock.calls[0][1] as { durationMillis: number }).durationMillis
  }

  it('counts down, shows the running time for three seconds, then turns blind', () => {
    renderPhone()

    expect(screen.getByText('Ziel 10,00 s')).toBeVisible()
    expect(clock()).toHaveTextContent('3')
    expect(button()).toHaveAccessibleName('Stoppknopf: Gleich geht’s los …')
    advance(2_100)
    expect(clock()).toHaveTextContent('1')
    advance(900 + 2_000)
    expect(clock().textContent).toMatch(/^1,9\d|^2,0\d/)
    expect(button()).toHaveAccessibleName('Stoppknopf: STOPP')
    advance(1_100)
    expect(clock()).toHaveTextContent('??,??')
    expect(screen.getByText('Die Uhr ist jetzt blind – zähl leise mit …')).toBeVisible()
  })

  it('does nothing on a touch during the countdown', () => {
    const { onAct } = renderPhone()

    advance(1_000)
    touch()

    expect(onAct).not.toHaveBeenCalled()
    expect(button()).toHaveAccessibleName('Stoppknopf: Gleich geht’s los …')
  })

  it('measures from the frame that started the clock to the touch, once', () => {
    const { onAct } = renderPhone()

    advance(3_000 + 9_970)
    touch()
    touch()

    expect(onAct).toHaveBeenCalledTimes(1)
    expect(onAct.mock.calls[0][0]).toBe('BUZZ')
    expect(Math.abs(measured(onAct) - 9_970)).toBeLessThanOrEqual(16)
    expect(button()).toHaveAccessibleName('Stoppknopf: Gestoppt – warte auf die anderen')
    expect(screen.queryByText(/9,9/)).toBeNull()
  })

  it('takes the button away once the time to stop is over', () => {
    renderPhone()

    advance(3_000 + 15_100)

    expect(screen.getByText('Zeit vorbei')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Stoppknopf/ })).toBeNull()
  })

  it('stands still in a pause and does not count the pause', () => {
    const signalAt = Date.now() + 3_000
    const { onAct, rerender } = renderPhone(RUNNING, signalAt)
    advance(3_000 + 6_000)

    rerender(RUNNING, null)
    advance(30_000)
    expect(button()).toHaveAccessibleName('Stoppknopf: Angehalten')
    touch()
    expect(onAct).not.toHaveBeenCalled()

    rerender(RUNNING, signalAt + 30_000)
    advance(4_000)
    touch()

    expect(Math.abs(measured(onAct) - 10_000)).toBeLessThanOrEqual(16)
  })

  it('after reloading in the blind part it runs from the start the server set', () => {
    const { onAct } = renderPhone(RUNNING, Date.now() - 5_000)
    advance(50)

    expect(clock()).toHaveTextContent('??,??')
    touch()

    expect(Math.abs(measured(onAct) - 5_050)).toBeLessThanOrEqual(16)
  })

  it('sends a stop measured before a pause again after it', () => {
    const signalAt = Date.now() + 3_000
    const { onAct, rerender } = renderPhone(RUNNING, signalAt)
    advance(3_000 + 8_000)
    touch()

    rerender(RUNNING, null)
    rerender(RUNNING, signalAt + 10_000)

    expect(onAct).toHaveBeenCalledTimes(2)
    expect(onAct.mock.calls[1][1]).toEqual(onAct.mock.calls[0][1])
  })

  it('shows its own stop from the server without the time', () => {
    renderPhone({ ...RUNNING, stopped: true })
    advance(3_500)

    expect(button()).toHaveAccessibleName('Stoppknopf: Gestoppt – warte auf die anderen')
  })

  it('shows the ranking with times, signed deviations, the best and the points', () => {
    renderPhone(SHOWING, null)

    const rows = within(screen.getByRole('list', { name: 'Rangliste' })).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual([
      'Dirk (Blau)Bester9,94 s−0,06',
      'Anna (Rot)10,12 s+0,12',
      'Ben (Rot)10,31 s+0,31',
      'Carla (Blau)kein Stopp',
    ])
    expect(screen.getByText('Bester: Dirk · Team Blau +15')).toBeVisible()
    expect(screen.getByText('Runde: Rot 0 · Blau 15')).toBeVisible()
  })

  it('puts everybody who stopped on the time line and names the ones who did not', () => {
    onLargeScreen()
    renderPhone(SHOWING, null)
    vi.unstubAllGlobals()

    const line = within(screen.getByRole('list', { name: 'Figuren auf dem Zahlenstrahl' }))
    expect(line.getByText('Dirk')).toBeInTheDocument()
    expect(line.queryByText('Carla')).toBeNull()
    expect(screen.getByText('Kein Stopp: Carla')).toBeVisible()
    expect(screen.getByText('Bester: Dirk · Team Blau +15')).toBeVisible()
  })
})

describe('the blind stopwatch on the TV', () => {
  it('shows target, clock and the rule without a button', () => {
    render(<blindStopwatch.SpectatorView content={RUNNING} signalAt={Date.now() + 3_000} />)

    expect(screen.getByText('Ziel 10,00 s')).toBeVisible()
    expect(
      screen.getByText(
        'Die Uhr läuft 3 Sekunden sichtbar, dann blind. Drücke STOPP genau bei 10,00 Sekunden.',
      ),
    ).toBeVisible()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows the ranking and the best at the reveal', () => {
    render(<blindStopwatch.SpectatorView content={SHOWING} signalAt={null} />)

    expect(
      within(screen.getByRole('list', { name: 'Rangliste' })).getAllByRole('listitem'),
    ).toHaveLength(4)
    expect(screen.getByText('Bester: Dirk · Team Blau +15')).toBeVisible()
  })
})
