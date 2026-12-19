import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ShowMomentsContext } from '@/connection/showMoments'
import { avatarCues } from '@/rounds/hotPotato/hotPotato'
import { HotPotatoPhoneView } from '@/rounds/hotPotato/HotPotatoPhoneView'
import { HotPotatoSettingsFields } from '@/rounds/hotPotato/HotPotatoSettingsFields'
import { HotPotatoSpectatorView } from '@/rounds/hotPotato/HotPotatoSpectatorView'
import { potatoView, twelvePlayers } from '@/rounds/hotPotato/fixtures'
import * as texts from '@/rounds/hotPotato/hotPotatoText'
import { summary } from '@/rounds/hotPotato/hotPotatoText'
import iconSvg from '@/rounds/hotPotato/icon.svg?raw'
import puffSvg from '@/rounds/hotPotato/puff.svg?raw'

function withEffect(effect: object, children: ReactNode) {
  return (
    <ShowMomentsContext
      value={[{ id: 7, moment: { type: 'roundEffect', roundType: 'hotPotato', effect } }]}
    >
      {children}
    </ShowMomentsContext>
  )
}

describe('hot potato', () => {
  it('sums up its settings', () => {
    expect(summary({ passes: 5, points: 10 })).toBe('5 Durchgänge · 10 Punkte je Platzer')
    expect(summary({ passes: 1, points: 1 })).toBe('1 Durchgang · 1 Punkt je Platzer')
  })

  it('offers passes and points per pop as settings', () => {
    const onChange = vi.fn()
    render(
      <HotPotatoSettingsFields
        settings={{ passes: 3, points: 20 }}
        onChange={onChange}
        idPrefix="entry"
        choices={null}
      />,
    )

    expect(screen.getByLabelText('Durchgänge')).toHaveValue(3)
    expect(screen.getByLabelText('Punkte je Platzer')).toHaveValue(20)
  })

  it('shows the holder the tap button with the count and locked throw buttons', () => {
    render(<HotPotatoPhoneView content={potatoView()} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(screen.getByText('Du hast die Kartoffel!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tipp! 5/8' })).toBeEnabled()
    const throws = within(screen.getByRole('list', { name: 'Werfen an' }))
    expect(throws.getByRole('button', { name: 'An Carla' })).toBeDisabled()
    expect(throws.getByRole('button', { name: 'An Dirk' })).toBeDisabled()
    expect(throws.queryByRole('button', { name: 'An Anna' })).not.toBeInTheDocument()
  })

  it('sends a tap on every press', () => {
    const act = vi.fn()
    render(<HotPotatoPhoneView content={potatoView()} allowedActions={['SUGGEST']} act={act} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Tipp! 5/8' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'tap' })
  })

  it('lets the holder throw once the potato is cool, naming the target by its place', () => {
    const act = vi.fn()
    render(
      <HotPotatoPhoneView
        content={potatoView({ taps: 8 })}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )

    expect(screen.getByRole('button', { name: 'Tipp! 8/8' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'An Dirk' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'throw', choice: 3 })
  })

  it('offers no throw to a removed player', () => {
    render(
      <HotPotatoPhoneView
        content={potatoView({
          taps: 8,
          players: potatoView().players.map((player) =>
            player.nickname === 'Carla' ? { ...player, removed: true } : player,
          ),
        })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'An Carla' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'An Dirk' })).toBeEnabled()
  })

  it('shows everyone else who holds the potato, without any button', () => {
    render(
      <HotPotatoPhoneView
        content={potatoView({ me: 'Carla' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Ben hat sie gerade')).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Ben hat die Kartoffel' })).toBeInTheDocument()
    expect(screen.getByTestId('potato')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the result of the pass after the pop on every phone', () => {
    render(
      <HotPotatoPhoneView
        content={potatoView({
          phase: 'popped',
          holder: null,
          taps: 0,
          lastPop: { holder: 'Carla', team: 'BLUE', points: 20 },
          me: 'Anna',
        })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Geplatzt bei Carla! +20 für Rot')).toBeInTheDocument()
    expect(screen.getByTestId('puff')).toBeInTheDocument()
    expect(screen.queryByTestId('potato')).not.toBeInTheDocument()
  })

  it('buzzes the phone when its player gets the potato', () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    const { rerender } = render(
      <HotPotatoPhoneView
        content={potatoView({ me: 'Carla' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )
    expect(vibrate).not.toHaveBeenCalled()

    rerender(
      <HotPotatoPhoneView
        content={potatoView({ me: 'Carla', holder: 'Carla', taps: 0 })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(vibrate).toHaveBeenCalledOnce()
  })

  it('shows the row, the potato over the holder, the rule and the pops on the main screen', () => {
    render(<HotPotatoSpectatorView content={potatoView({ me: null })} />)

    const row = within(screen.getByRole('list', { name: 'Spieler' }))
    expect(row.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Anna',
      'Ben',
      'Carla',
      'Dirk',
    ])
    expect(screen.getByText('Heiß!')).toBeInTheDocument()
    expect(screen.getByText('Ben: 5 von 8')).toBeInTheDocument()
    expect(screen.getByText(/Ben: 8× tippen, dann weiterwerfen/)).toBeInTheDocument()
    expect(screen.getByText('Durchgang 2 von 3', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Platzer Blau: 1')).toBeInTheDocument()
    expect(screen.getByText(texts.FUSE_HINT)).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('fits twelve players in one row', () => {
    render(
      <HotPotatoSpectatorView
        content={potatoView({ me: null, players: twelvePlayers(), holder: 'Spieler 7' })}
      />,
    )

    expect(
      within(screen.getByRole('list', { name: 'Spieler' })).getAllByRole('listitem'),
    ).toHaveLength(12)
    expect(parseFloat(screen.getByTestId('potato').style.left)).toBeCloseTo((6.5 / 12) * 100, 2)
  })

  it('lets the potato hop on a throw and tells when it jumped on its own', () => {
    render(
      withEffect(
        { type: 'jumped', from: 'Dirk', to: 'Ben' },
        <HotPotatoSpectatorView content={potatoView({ me: null, taps: 0 })} />,
      ),
    )

    expect(screen.getByText(texts.JUMP_LINE)).toBeInTheDocument()
    expect(screen.getByTestId('potato').firstElementChild).toHaveClass(
      'motion-safe:animate-potato-hop',
    )
  })

  it('shows the puff and who gets the points after a pop on the main screen', () => {
    render(
      withEffect(
        { type: 'popped', holder: 'Carla', team: 'BLUE', points: 20 },
        <HotPotatoSpectatorView
          content={potatoView({
            me: null,
            phase: 'popped',
            holder: null,
            lastPop: { holder: 'Carla', team: 'BLUE', points: 20 },
            bluePops: 2,
          })}
        />,
      ),
    )

    expect(screen.getByText('Geplatzt bei Carla! +20 für Rot')).toBeInTheDocument()
    expect(screen.getByTestId('puff')).toBeInTheDocument()
  })

  it('makes the holder look shocked when it pops', () => {
    expect(avatarCues({ type: 'popped', holder: 'Carla', team: 'BLUE', points: 20 })).toEqual([
      { mood: 'shocked', player: 'Carla' },
    ])
    expect(avatarCues({ type: 'thrown', from: 'Ben', to: 'Carla' })).toEqual([])
  })

  it('names no explosives anywhere', () => {
    const shown = [
      ...Object.values(texts).filter((each) => typeof each === 'string'),
      texts.popLine({ holder: 'Carla', team: 'BLUE', points: 20 }),
      texts.ruleLine(potatoView()),
      iconSvg,
      puffSvg,
    ].join(' ')
    for (const word of ['Bombe', 'Explosion', 'Sprengstoff', 'explod', 'bomb']) {
      expect(shown.toLowerCase()).not.toContain(word.toLowerCase())
    }
  })
})
