import { act as reactAct, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { BombFront, RoundAction } from '@/generated/messages'
import { avatarCues, sounds } from '@/rounds/confettiBomb/confettiBomb'
import { ConfettiBombPhoneView } from '@/rounds/confettiBomb/ConfettiBombPhoneView'
import { ConfettiBombSettingsFields } from '@/rounds/confettiBomb/ConfettiBombSettingsFields'
import { ConfettiBombSpectatorView } from '@/rounds/confettiBomb/ConfettiBombSpectatorView'
import { clockText, summary } from '@/rounds/confettiBomb/confettiBombText'
import { FRONTS, PAGES, bombView, reviewView } from '@/rounds/confettiBomb/fixtures'

const NOW = new Date('2026-12-24T20:00:00Z').getTime()

function withEffect(effect: object, children: ReactNode) {
  return (
    <ShowMomentsContext
      value={[{ id: 7, moment: { type: 'roundEffect', roundType: 'confettiBomb', effect } }]}
    >
      {children}
    </ShowMomentsContext>
  )
}

function atTheBomb(front: BombFront, act = vi.fn()) {
  render(
    <ConfettiBombPhoneView
      content={bombView({ front, kind: front.kind, me: 'Ben' })}
      allowedActions={['SUGGEST']}
      act={act}
      signalAt={NOW + 137_000}
    />,
  )
  return act
}

function reader(pages = [PAGES.wires, PAGES.symbols], module = 1) {
  return (
    <ConfettiBombPhoneView
      content={bombView({ pages, module, me: 'Carla' })}
      allowedActions={[]}
      act={vi.fn()}
    />
  )
}

describe('confetti bomb', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => vi.useRealTimers())

  it('sums up its settings', () => {
    expect(summary({ minutes: 4, modules: 4, points: 10 })).toBe(
      '4 Module · 4 Minuten · 10 Punkte je Modul',
    )
    expect(summary({ minutes: 2, modules: 1, points: 1 })).toBe(
      '1 Modul · 2 Minuten · 1 Punkt je Modul',
    )
  })

  it('writes the clock in minutes and seconds', () => {
    expect(clockText(134)).toBe('2:14')
    expect(clockText(9)).toBe('0:09')
  })

  it('offers time, modules and points as settings', () => {
    render(
      <ConfettiBombSettingsFields
        settings={{ minutes: 4, modules: 4, points: 10 }}
        onChange={vi.fn()}
        idPrefix="entry"
        choices={null}
      />,
    )

    expect(screen.getByLabelText('Zeit in Minuten')).toHaveValue(4)
    expect(screen.getByLabelText('Module')).toHaveValue(4)
    expect(screen.getByLabelText('Punkte je Modul')).toHaveValue(10)
  })

  it('cuts a wire only after it was chosen', () => {
    const act = atTheBomb(FRONTS.wires)
    expect(screen.getByText('Nummer K7-42')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tippe auf einen Draht' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Draht 2: Blau' }))
    expect(act).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Draht 2 (Blau) durchschneiden' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'cut', choice: 1 })
  })

  it('presses a symbol and locks those already pressed', () => {
    const act = atTheBomb(FRONTS.symbols)

    expect(screen.getByRole('button', { name: 'Eule' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Schlüssel' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'press', choice: 2 })
  })

  it('sends the time on its clock when the button comes up', () => {
    const act = atTheBomb(FRONTS.button)
    const button = screen.getByRole('button', { name: 'PARTY' })
    expect(screen.getByTestId('bomb-lamp')).toHaveTextContent('Lampe aus')
    expect(screen.getByTestId('bomb-clock')).toHaveTextContent('2:17')

    fireEvent.pointerDown(button)
    reactAct(() => void vi.advanceTimersByTime(1500))
    expect(screen.getByTestId('bomb-clock')).toHaveTextContent('2:16')
    fireEvent.pointerUp(button)

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { text: 'hold' }],
      ['SUGGEST', { text: 'release', durationMillis: 135_500 }],
    ])
  })

  it('holds the button with the space bar too', () => {
    const act = atTheBomb(FRONTS.button)
    const button = screen.getByRole('button', { name: 'PARTY' })

    fireEvent.keyDown(button, { key: ' ' })
    fireEvent.keyDown(button, { key: ' ', repeat: true })
    fireEvent.keyUp(button, { key: ' ' })

    expect(act).toHaveBeenCalledTimes(2)
  })

  it('makes no move when the device takes the touch away', () => {
    const act = atTheBomb(FRONTS.button)
    const button = screen.getByRole('button', { name: 'PARTY' })

    fireEvent.pointerDown(button)
    fireEvent.pointerCancel(button)
    fireEvent.pointerUp(button)

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'hold' })
  })

  it('names the colour of the lamp only while the button is held on this device', () => {
    atTheBomb({ ...FRONTS.button, lamp: 'BLUE' })
    const button = screen.getByRole('button', { name: 'PARTY' })
    expect(screen.getByTestId('bomb-lamp')).toHaveTextContent('Lampe aus')

    fireEvent.pointerDown(button)
    expect(screen.getByTestId('bomb-lamp')).toHaveTextContent('Blau')

    fireEvent.pointerCancel(button)
    expect(screen.getByTestId('bomb-lamp')).toHaveTextContent('Lampe aus')
  })

  it('lets go of the button when the game is paused', () => {
    const act = vi.fn()
    const view = (allowedActions: RoundAction[]) => (
      <ConfettiBombPhoneView
        content={bombView({ front: FRONTS.button, kind: 'BUTTON', me: 'Ben' })}
        allowedActions={allowedActions}
        act={act}
      />
    )
    const { rerender } = render(view(['SUGGEST']))
    fireEvent.pointerDown(screen.getByRole('button', { name: 'PARTY' }))
    rerender(view([]))
    rerender(view(['SUGGEST']))
    fireEvent.pointerUp(screen.getByRole('button', { name: 'PARTY' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'hold' })
  })

  it('shows the lights one after the other and starts again', () => {
    atTheBomb(FRONTS.lights)
    const seen: string[] = []
    for (let step = 0; step < 7; step++) {
      seen.push(screen.getByTestId('blinking-light').textContent)
      reactAct(() => void vi.advanceTimersByTime(1000))
      expect(screen.getByTestId('blinking-light')).toHaveTextContent('')
      reactAct(() => void vi.advanceTimersByTime(200))
    }

    expect(seen).toEqual(['Rot', 'Blau', 'Grün', 'Lila', 'Weiß', '', 'Rot'])
  })

  it('presses colours for the lights', () => {
    const act = atTheBomb(FRONTS.lights)
    expect(screen.getByText('2 von 5 richtig gedrückt')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Lila' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'light', choice: 5 })
  })

  it('shows a reader their entries but nothing to operate', () => {
    render(reader())

    expect(screen.getByText('Frag Ben aus!')).toBeInTheDocument()
    const page = within(screen.getByRole('article', { name: 'Anleitung: Drähte' }))
    expect(page.getByText('Mehr als ein roter Draht?')).toBeInTheDocument()
    expect(page.getByText('Nimm den zweiten von oben.')).toBeInTheDocument()
    expect(screen.queryByTestId('bomb-front')).not.toBeInTheDocument()
  })

  it('lets a reader turn the pages and opens the page of a new module', () => {
    const { rerender } = render(reader())
    fireEvent.click(screen.getByRole('button', { name: '2. Zeichen' }))
    expect(screen.getByRole('article', { name: 'Anleitung: Zeichen' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '1. Drähte jetzt' }))
    expect(screen.getByRole('article', { name: 'Anleitung: Drähte' })).toBeInTheDocument()

    rerender(reader([PAGES.wires, PAGES.symbols], 2))
    expect(screen.getByRole('article', { name: 'Anleitung: Zeichen' })).toBeInTheDocument()
  })

  it.each([
    [PAGES.symbols, ['12', '48']],
    [PAGES.button, ['Blau 4', '„PARTY“', '+2']],
    [PAGES.lights, ['Stelle 1, 3 und 5Rot → Grün', 'Stelle 2 und 4Blau → Weiß']],
  ])('writes the entries of every kind of page', (page, texts) => {
    render(reader([page], page.module))

    for (const text of texts) {
      expect(screen.getByRole('article')).toHaveTextContent(text)
    }
  })

  it('tells someone who joined during the round to wait', () => {
    render(reader([]))

    expect(screen.getByText(/Du spielst ab der nächsten Runde mit/)).toBeInTheDocument()
  })

  it('shows clock, modules and faults on the main screen, but nothing to operate', () => {
    render(
      <ConfettiBombSpectatorView
        content={bombView({ solved: 2, module: 3, faults: 1 })}
        signalAt={NOW + 134_000}
      />,
    )

    expect(screen.getByTestId('bomb-clock')).toHaveTextContent('2:14')
    expect(screen.getByText('Modul 3 von 4: Drähte')).toBeInTheDocument()
    expect(
      screen.getByText('Ben sieht die Vorderseite. Alle anderen haben die Anleitung.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Fehler: 1 von 3')).toBeInTheDocument()
    expect(screen.getByText('2 Module entschärft')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('lets the clock stand still while the game is paused', () => {
    render(<ConfettiBombSpectatorView content={bombView()} signalAt={null} />)

    expect(screen.getByTestId('bomb-clock')).toHaveTextContent('-:--')
  })

  it('says what a fault costs', () => {
    render(
      withEffect(
        { type: 'faultMade', player: 'Ben', faults: 1, seconds: 20 },
        <ConfettiBombSpectatorView content={bombView({ faults: 1 })} />,
      ),
    )

    expect(screen.getByText('Falsch! 20 Sekunden weniger.')).toBeInTheDocument()
  })

  it('rains confetti and shows front, manual and solution at the end', () => {
    render(
      withEffect({ type: 'bombWentOff' }, <ConfettiBombSpectatorView content={reviewView()} />),
    )

    expect(screen.getByTestId('confetti-rain')).toBeInTheDocument()
    expect(screen.getByText('Konfetti!')).toBeInTheDocument()
    expect(screen.getByText('Das war der 3. Fehler. 2 Module entschärft.')).toBeInTheDocument()
    expect(screen.getByText('+20 für beide Teams')).toBeInTheDocument()
    expect(screen.getByTestId('bomb-front')).toHaveTextContent('Nummer K7-42')
    expect(screen.getByRole('article', { name: 'Anleitung: Drähte' })).toBeInTheDocument()
    expect(screen.getByText('Draht 2 (blau)')).toBeInTheDocument()
  })

  it('shocks the player who made the fault, and everybody at the bang', () => {
    expect(avatarCues({ type: 'faultMade', player: 'Ben' })).toEqual([
      { mood: 'shocked', player: 'Ben' },
    ])
    expect(avatarCues({ type: 'bombWentOff' })).toHaveLength(2)
    expect(avatarCues({ type: 'bombDefused' })).toEqual([])
  })

  it('has a sound for every show moment', () => {
    for (const type of ['faultMade', 'moduleSolved', 'bombDefused', 'bombWentOff']) {
      expect(sounds({ type })).not.toHaveLength(0)
    }
  })
})
