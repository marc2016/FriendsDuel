import { act as actNow, render, screen, within } from '@testing-library/react'
import { fireEvent } from '@testing-library/react'
import { avatarCues } from '@/rounds/tapRace/tapRace'
import { TapRacePhoneView } from '@/rounds/tapRace/TapRacePhoneView'
import { TapRaceSpectatorView } from '@/rounds/tapRace/TapRaceSpectatorView'
import { lane, relayView, soloView } from '@/rounds/tapRace/fixtures'
import { summary } from '@/rounds/tapRace/tapRaceText'

describe('tap race', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sums up its settings', () => {
    expect(summary({ mode: 'relay', heats: 2, points: 30 })).toBe(
      '2 Läufe · Team-Staffel · 30 Punkte',
    )
    expect(summary({ mode: 'solo', heats: 1, points: 20 })).toBe(
      '1 Lauf · Jeder für sich · 20 Punkte',
    )
  })

  it('shows all lanes small, the own taps, the place and the button on the phone', () => {
    render(<TapRacePhoneView content={soloView()} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(
      within(screen.getByRole('list', { name: 'Bahnen' })).getAllByRole('listitem'),
    ).toHaveLength(4)
    expect(screen.getByText('Tipps 85/120')).toBeInTheDocument()
    expect(screen.getByText('Platz 2.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'TIPP!' })).toBeEnabled()
  })

  it('counts a tap at once and reports the gathered taps every 200 ms', () => {
    vi.useFakeTimers()
    const act = vi.fn()
    render(<TapRacePhoneView content={soloView()} allowedActions={['SUGGEST']} act={act} />)
    const button = screen.getByRole('button', { name: 'TIPP!' })

    fireEvent.pointerDown(button)
    expect(screen.getByText('Tipps 86/120')).toBeInTheDocument()
    fireEvent.pointerDown(button)
    fireEvent.pointerDown(button)
    expect(act).not.toHaveBeenCalled()

    actNow(() => {
      vi.advanceTimersByTime(200)
    })

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'tap', choice: 3 })
  })

  it('reports at once when the shown count reaches the finish', () => {
    const act = vi.fn()
    render(
      <TapRacePhoneView
        content={soloView({ lanes: [lane('Anna', 118)] })}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )
    const button = screen.getByRole('button', { name: 'TIPP!' })

    fireEvent.pointerDown(button)
    fireEvent.pointerDown(button)
    fireEvent.pointerDown(button)

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'tap', choice: 2 })
    expect(screen.getByText('Tipps 120/120')).toBeInTheDocument()
  })

  it('shows the countdown big instead of the button', () => {
    render(
      <TapRacePhoneView
        content={soloView({ phase: 'countdown', countdown: 2 })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'TIPP!' })).toBeNull()
  })

  it('shows the place once in the finish', () => {
    render(
      <TapRacePhoneView
        content={soloView({ lanes: [lane('Anna', 120, { finished: true, place: 1 })] })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText(/Im Ziel!/)).toHaveTextContent('Im Ziel! Platz 1.')
  })

  it('tells a waiting relay runner who runs and locks the button', () => {
    render(
      <TapRacePhoneView
        content={relayView({ me: 'Ben', myTeam: 'RED' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Anna läuft – du bist als Nächster dran')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'TIPP!' })).toBeDisabled()
  })

  it('shows twelve lanes, the hint and in the relay who runs and who comes next on the main screen', () => {
    const twelve = Array.from({ length: 12 }, (_, i) => lane(`Spieler ${i + 1}`, i * 10))
    const { unmount } = render(
      <TapRaceSpectatorView content={soloView({ lanes: twelve, me: null })} />,
    )
    expect(
      within(screen.getByRole('list', { name: 'Bahnen' })).getAllByRole('listitem'),
    ).toHaveLength(12)
    expect(
      screen.getByText(/Tippen, so schnell du kannst · Ziel bei 120 Tipps/),
    ).toBeInTheDocument()
    unmount()

    render(<TapRaceSpectatorView content={relayView({ me: null })} />)

    expect(screen.getByText('Rot: jetzt Anna, dann Ben')).toBeInTheDocument()
    expect(screen.getByText('Blau: jetzt Carla, dann Dirk')).toBeInTheDocument()
    expect(screen.getAllByTestId('leg-end')).toHaveLength(2)
  })

  it('shows the places with race points and the averages after a heat', () => {
    render(
      <TapRaceSpectatorView
        content={soloView({
          phase: 'heatResult',
          places: [
            { owner: 'Ben', team: 'RED', place: 1, taps: 120, racePoints: 20 },
            { owner: 'Carla', team: 'BLUE', place: 2, taps: 120, racePoints: 15 },
          ],
          standings: [
            { owner: 'Ben', team: 'RED', points: 20 },
            { owner: 'Anna', team: 'RED', points: 5 },
            { owner: 'Carla', team: 'BLUE', points: 15 },
          ],
        })}
      />,
    )

    const board = screen.getByRole('region', { name: 'Ergebnis Lauf 1' })
    expect(board).toHaveTextContent('1. Ben+20')
    expect(board).toHaveTextContent('Schnitt: Rot 12,5 · Blau 15')
  })

  it('makes the figures of a team without the win sad', () => {
    expect(avatarCues({ type: 'raceOver', winners: ['RED'] } as never)).toEqual([
      { mood: 'sad', team: 'BLUE' },
    ])
    expect(avatarCues({ type: 'finished', owner: 'Anna', team: 'RED', place: 1 } as never)).toEqual(
      [],
    )
  })
})
