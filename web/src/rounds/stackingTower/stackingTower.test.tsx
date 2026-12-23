import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { avatarCues } from '@/rounds/stackingTower/stackingTower'
import { StackingTowerPhoneView } from '@/rounds/stackingTower/StackingTowerPhoneView'
import { StackingTowerSettingsFields } from '@/rounds/stackingTower/StackingTowerSettingsFields'
import { StackingTowerSpectatorView } from '@/rounds/stackingTower/StackingTowerSpectatorView'
import { RULES, towerOf, towerView } from '@/rounds/stackingTower/fixtures'
import { positionAt, speedOf, swingAt } from '@/rounds/stackingTower/swing'
import { summary } from '@/rounds/stackingTower/stackingTowerText'
import casesJson from '../../../../server/src/test/resources/stacking-tower/swing-cases.json?raw'

type SwingCase = {
  durationMillis: number
  width: number
  height: number
  number: number
  position: number
}

const CASES: SwingCase[] = JSON.parse(casesJson)

function bricks(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    position: 30,
    width: 40,
    perfect: index === 0,
  }))
}

describe('stacking tower', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('swings as the server counts, on the shared cases', () => {
    expect(CASES.length).toBeGreaterThan(5)
    for (const each of CASES) {
      expect(positionAt(each.durationMillis, each.width, each.height, each.number, RULES)).toBe(
        each.position,
      )
    }
    expect(swingAt(2500, 40, 0, 1, RULES)).toBe(45)
    expect(speedOf(5, RULES)).toBe(50)
    expect(speedOf(20, RULES)).toBe(90)
  })

  it('sums up its settings', () => {
    expect(summary({ seconds: 60, points: 20, perfectBonus: 5 })).toBe(
      '1:00 Min · 20 Punkte · Bonus 5',
    )
    expect(summary({ seconds: 90, points: 30, perfectBonus: 0 })).toBe(
      '1:30 Min · 30 Punkte · ohne Bonus',
    )
  })

  it('offers building time, points and bonus as settings', () => {
    render(
      <StackingTowerSettingsFields
        settings={{ seconds: 60, points: 20, perfectBonus: 5 }}
        onChange={vi.fn()}
        idPrefix="entry"
        choices={null}
      />,
    )

    expect(screen.getByLabelText('Bauzeit (Sekunden)')).toHaveValue(60)
    expect(screen.getByLabelText('Punkte für den Sieg')).toHaveValue(20)
    expect(screen.getByLabelText('Bonus je perfektem Stein')).toHaveValue(5)
  })

  it('draws the brick where the clock says and sends the duration it drew from', () => {
    vi.useFakeTimers({
      toFake: ['Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    const act = vi.fn()
    const anchor = Date.now()
    render(
      <StackingTowerPhoneView
        content={towerView()}
        allowedActions={['BUZZ']}
        act={act}
        signalAt={anchor}
      />,
    )
    expect(screen.getByText('Stapelturm · Du bist dran')).toBeInTheDocument()

    actNow(() => {
      vi.advanceTimersByTime(1100)
    })
    const red = screen.getByTestId('tower-RED')
    const swing = within(red).getByTestId('swing')
    expect(parseFloat(swing.style.left)).toBeCloseTo(swingAt(1100, 40, 0, 1, RULES), 0)

    const button = screen.getByRole('button', { name: 'Fallen lassen' })
    expect(button).toBeEnabled()
    fireEvent.pointerDown(button)
    fireEvent.pointerDown(button)

    expect(act).toHaveBeenCalledOnce()
    const [action, input] = act.mock.calls[0]
    expect(action).toBe('BUZZ')
    expect(input.choice).toBe(1)
    expect(Math.abs(input.durationMillis - 1100)).toBeLessThanOrEqual(20)
  })

  it('locks the button after the thinking time', () => {
    vi.useFakeTimers({
      toFake: ['Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    const act = vi.fn()
    render(
      <StackingTowerPhoneView
        content={towerView()}
        allowedActions={['BUZZ']}
        act={act}
        signalAt={Date.now()}
      />,
    )

    actNow(() => {
      vi.advanceTimersByTime(8100)
    })
    const button = screen.getByRole('button', { name: 'Fallen lassen' })
    expect(button).toBeDisabled()
    fireEvent.pointerDown(button)
    expect(act).not.toHaveBeenCalled()
  })

  it('freezes the brick and locks the button while the game is paused', () => {
    vi.useFakeTimers({
      toFake: ['Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    const { rerender } = render(
      <StackingTowerPhoneView
        content={towerView()}
        allowedActions={['BUZZ']}
        act={vi.fn()}
        signalAt={Date.now()}
      />,
    )
    actNow(() => {
      vi.advanceTimersByTime(1000)
    })
    const left = within(screen.getByTestId('tower-RED')).getByTestId('swing').style.left

    rerender(
      <StackingTowerPhoneView
        content={towerView()}
        allowedActions={[]}
        act={vi.fn()}
        signalAt={null}
      />,
    )
    actNow(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(within(screen.getByTestId('tower-RED')).getByTestId('swing').style.left).toBe(left)
    expect(screen.getByRole('button', { name: 'Fallen lassen' })).toBeDisabled()
  })

  it('tells a player who is not at turn who is and shows no button', () => {
    render(
      <StackingTowerPhoneView
        content={towerView({ me: 'Ben' })}
        allowedActions={[]}
        act={vi.fn()}
        signalAt={Date.now()}
      />,
    )

    expect(screen.getByText('Stapelturm · Anna ist dran – danach du')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Fallen lassen' })).not.toBeInTheDocument()
    expect(screen.getByText('Blau · 0 Steine')).toBeInTheDocument()
  })

  it('shows both towers, their height and who is at turn on the main screen', () => {
    render(
      <StackingTowerSpectatorView
        content={towerView({
          me: null,
          myTeam: null,
          towers: [
            towerOf('RED', { bricks: bricks(11), height: 11 }),
            towerOf('BLUE', { bricks: bricks(9), height: 9, atTurn: 'Dirk' }),
          ],
        })}
        signalAt={Date.now()}
      />,
    )

    expect(screen.getByText('Rot 11 Steine')).toBeInTheDocument()
    expect(screen.getByText('Blau 9 Steine')).toBeInTheDocument()
    expect(screen.getByText('am Zug: Anna')).toBeInTheDocument()
    expect(screen.getByText('am Zug: Dirk')).toBeInTheDocument()
    expect(screen.getByText('Beim Tippen aufs Handy schauen')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps the top and the swinging brick of a high tower in view', () => {
    render(
      <StackingTowerSpectatorView
        content={towerView({
          me: null,
          towers: [towerOf('RED', { bricks: bricks(30), height: 30 }), towerOf('BLUE')],
        })}
        signalAt={Date.now()}
      />,
    )

    const red = screen.getByTestId('tower-RED')
    expect(within(red).queryByTestId('base')).not.toBeInTheDocument()
    const shown = within(red).getAllByTestId('brick')
    expect(shown.length).toBeLessThan(30)
    const top = Math.max(...shown.map((brick) => parseFloat(brick.style.bottom)))
    expect(parseFloat(within(red).getByTestId('swing').style.bottom)).toBeGreaterThan(top)
    expect(parseFloat(within(red).getByTestId('swing').style.bottom)).toBeLessThan(100)
  })

  it('shows the result with heights, perfect bricks and points', () => {
    render(
      <StackingTowerPhoneView
        content={towerView({
          phase: 'result',
          towers: [
            towerOf('RED', { bricks: bricks(11), height: 11, perfect: 2, swing: null }),
            towerOf('BLUE', { bricks: bricks(9), height: 9, perfect: 1, swing: null }),
          ],
          winners: ['RED'],
          points: [30, 5],
        })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    const result = within(screen.getByRole('region', { name: 'Ergebnis' }))
    expect(result.getByText('Team Rot gewinnt')).toBeInTheDocument()
    expect(result.getByText('2 perfekte Steine')).toBeInTheDocument()
    expect(result.getByText('+30')).toBeInTheDocument()
    expect(result.getByText('+5')).toBeInTheDocument()
  })

  it('shocks the player of a missed brick and saddens the losing team', () => {
    expect(
      avatarCues({
        type: 'dropped',
        team: 'RED',
        player: 'Ben',
        outcome: 'miss',
        position: 90,
        width: 10,
        cutPosition: 90,
        cutWidth: 10,
        height: 1,
      }),
    ).toEqual([{ mood: 'shocked', player: 'Ben' }])
    expect(avatarCues({ type: 'finished', winners: ['RED'] })).toEqual([
      { mood: 'sad', team: 'BLUE' },
    ])
  })
})
