import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext } from '@/connection/showMoments'
import { avatarCues } from '@/rounds/pixelSnakes/pixelSnakes'
import { PixelSnakesPhoneView } from '@/rounds/pixelSnakes/PixelSnakesPhoneView'
import { PixelSnakesSettingsFields } from '@/rounds/pixelSnakes/PixelSnakesSettingsFields'
import { PixelSnakesSpectatorView } from '@/rounds/pixelSnakes/PixelSnakesSpectatorView'
import { fullView, snakesView } from '@/rounds/pixelSnakes/fixtures'
import { summary } from '@/rounds/pixelSnakes/pixelSnakesText'

const RESULT = {
  lengths: [
    { nickname: 'Anna', team: 'RED' as const, length: 9 },
    { nickname: 'Carla', team: 'BLUE' as const, length: 5 },
  ],
  averages: { RED: 9, BLUE: 5 },
  winners: ['RED' as const],
  longest: ['Anna'],
  points: { RED: 25, BLUE: 0 },
}

describe('pixel snakes', () => {
  it('sums up its settings', () => {
    expect(summary({ seconds: 120, points: 20, bonus: 5 })).toBe('2:00 Min · 20 Punkte · Bonus 5')
    expect(summary({ seconds: 90, points: 30, bonus: 0 })).toBe('1:30 Min · 30 Punkte · ohne Bonus')
  })

  it('offers the three numbers as settings', () => {
    const onChange = vi.fn()
    render(
      <PixelSnakesSettingsFields
        settings={{ seconds: 120, points: 20, bonus: 5 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Bonus für die längste Schlange'), {
      target: { value: '0' },
    })

    expect(screen.getByLabelText('Spieldauer (Sekunden)')).toHaveValue(120)
    expect(screen.getByLabelText('Punkte für das längere Team')).toHaveValue(20)
    expect(onChange).toHaveBeenCalledWith({ seconds: 120, points: 20, bonus: 0 })
  })

  it('shows the own colour, length, the whole field and the pad on the phone', () => {
    render(
      <PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )

    expect(screen.getByTestId('own-colour')).toHaveTextContent('Anna')
    expect(screen.getByText('Länge 5')).toBeInTheDocument()
    expect(screen.getAllByTestId('coin')).toHaveLength(6)
    expect(screen.getByTestId('own-head')).toBeInTheDocument()
    expect(
      within(screen.getByRole('group', { name: 'Steuerkreuz' })).getAllByRole('button'),
    ).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'Rechts' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('steers on touch and marks the direction at once', () => {
    const act = vi.fn()
    render(<PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={act} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Hoch' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'up' })
    expect(screen.getByRole('button', { name: 'Hoch' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('steers with the arrow keys and W, A, S, D', () => {
    const act = vi.fn()
    render(<PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={act} />)

    fireEvent.keyDown(window, { key: 'ArrowDown' })
    fireEvent.keyDown(window, { key: 'a' })

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { text: 'down' }],
      ['SUGGEST', { text: 'left' }],
    ])
  })

  describe('with the stick', () => {
    // jsdom knows neither pointer capture nor places on the screen: the middle is at 0, 0.
    beforeEach(() => {
      HTMLElement.prototype.setPointerCapture = vi.fn()
      HTMLElement.prototype.hasPointerCapture = () => true
    })

    const push = (clientX: number, clientY: number) =>
      fireEvent.pointerDown(screen.getByTestId('stick'), { clientX, clientY })

    it('turns once where the stick points', () => {
      const act = vi.fn()
      render(<PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={act} />)

      push(0, -40)
      push(2, -44)

      expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'up' })
    })

    it('goes aside first to turn back', () => {
      const act = vi.fn()
      render(<PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={act} />)

      push(-40, 15)

      expect(act.mock.calls).toEqual([
        ['SUGGEST', { text: 'down' }],
        ['SUGGEST', { text: 'left' }],
      ])
    })

    it('waits until there is room for a further turn', () => {
      const act = vi.fn()
      const phone = (planned: ('UP' | 'LEFT')[]) => (
        <PixelSnakesPhoneView
          content={snakesView({ planned })}
          allowedActions={['SUGGEST']}
          act={act}
        />
      )
      const { rerender } = render(phone(['UP', 'LEFT']))
      push(0, 40)
      expect(act).not.toHaveBeenCalled()

      rerender(phone(['LEFT']))
      expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'down' })
    })

    it('steers a held stick only once the own snake moves', () => {
      const act = vi.fn()
      const phone = (phase: string) => (
        <PixelSnakesPhoneView
          content={snakesView({ phase })}
          allowedActions={['SUGGEST']}
          act={act}
        />
      )
      const { rerender } = render(phone('countdown'))
      push(0, 40)
      expect(act).not.toHaveBeenCalled()

      rerender(phone('playing'))
      expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'down' })
    })
  })

  it('names every snake on the field, the own one "Du"', () => {
    const { unmount } = render(
      <PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )
    expect(screen.getByTestId('name-Anna')).toHaveTextContent('Du')
    expect(screen.getByTestId('name-Ben')).toHaveTextContent('Ben')
    unmount()

    render(<PixelSnakesSpectatorView content={snakesView()} />)
    expect(screen.getByTestId('name-Anna')).toHaveTextContent('Anna')
  })

  it('ignores turning back into the own snake', () => {
    const act = vi.fn()
    render(<PixelSnakesPhoneView content={snakesView()} allowedActions={['SUGGEST']} act={act} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Links' }))

    expect(act).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Rechts' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('marks the last planned turn', () => {
    render(
      <PixelSnakesPhoneView
        content={snakesView({ planned: ['UP', 'LEFT'] })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Links' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('locks the pad and counts down the restart while the own snake waits', () => {
    const act = vi.fn()
    render(
      <PixelSnakesPhoneView
        content={snakesView({ me: 'Dirk' })}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )

    fireEvent.keyDown(window, { key: 'ArrowUp' })

    expect(screen.getByText('Neustart in 2 Sekunden')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hoch' })).toBeDisabled()
    expect(act).not.toHaveBeenCalled()
  })

  it('shows the result instead of the pad after the final whistle', () => {
    render(
      <PixelSnakesPhoneView
        content={snakesView({ phase: 'finalWhistle', result: RESULT })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Team Rot gewinnt')).toBeInTheDocument()
    expect(screen.getByText('Längste Schlange: Anna')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Steuerkreuz' })).not.toBeInTheDocument()
  })

  it('shows the field, the averages and all players by length on the TV', () => {
    render(<PixelSnakesSpectatorView content={snakesView()} />)

    expect(screen.getByText('Rot: Ø 4')).toBeInTheDocument()
    expect(screen.getByText('Blau: Ø 3,5')).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'Schlangen nach Länge' })).getAllByRole(
      'listitem',
    )
    expect(rows.map((row) => row.textContent)).toEqual(['Anna5', 'Carla4', 'Ben3', 'DirkNeustart'])
  })

  it('shows twelve snakes on the largest field on the TV', () => {
    render(<PixelSnakesSpectatorView content={fullView()} />)

    expect(screen.getByRole('img', { name: 'Spielfeld 32 × 18' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'Schlangen nach Länge' })).getAllByRole('listitem'),
    ).toHaveLength(12)
  })

  it('flashes a crashed snake on the TV', () => {
    vi.useFakeTimers()
    render(
      <ShowMomentsContext.Provider
        value={[
          {
            id: 1,
            moment: {
              type: 'roundEffect',
              roundType: 'pixelSnakes',
              effect: { type: 'snakeCrash', player: 'Ben', cause: 'wall', place: -1 },
            },
          },
        ]}
      >
        <PixelSnakesSpectatorView content={snakesView()} />
      </ShowMomentsContext.Provider>,
    )

    expect(screen.getByTestId('snake-Ben')).toHaveClass('animate-pulse')
    actNow(() => {
      vi.advanceTimersByTime(700)
    })
    expect(screen.getByTestId('snake-Ben')).not.toHaveClass('animate-pulse')
    vi.useRealTimers()
  })

  it('shocks the crashed player and saddens the team without the win', () => {
    expect(avatarCues({ type: 'snakeCrash', player: 'Ben', cause: 'wall', place: -1 })).toEqual([
      { mood: 'shocked', player: 'Ben' },
    ])
    expect(
      avatarCues({ type: 'finalWhistle', winners: ['RED'], averages: {}, longest: ['Anna'] }),
    ).toEqual([{ mood: 'sad', team: 'BLUE' }])
  })
})
