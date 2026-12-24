import { act, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { ReactionRoundView } from '@/generated/messages'
import { PlaySoundContext } from '@/sound/playSound'
import { avatarCues, reactionRound, summary } from './reactionRound'
import { SCORED, WAITING } from './fixtures'

const scored: NumberedShowMoment = {
  id: 1,
  moment: {
    type: 'roundEffect',
    roundType: 'reactionRound',
    effect: { type: 'scored', winners: ['Carla'], winningTeams: ['BLUE'], falseStarts: ['Ben'] },
  },
}

function renderPhone(content: ReactionRoundView, signalAt: number | null = null) {
  return render(
    <reactionRound.PhoneView
      content={content}
      allowedActions={['BUZZ']}
      act={vi.fn()}
      signalAt={signalAt}
    />,
  )
}

describe('the reaction round', () => {
  it('sums up its settings', () => {
    expect(summary({ heats: 5, points: 10 })).toBe('5 Durchgänge · 10 Punkte')
    expect(summary({ heats: 1, points: 1 })).toBe('1 Durchgang · 1 Punkt')
  })

  it('brings its own button instead of the buzzer', () => {
    expect(reactionRound.ownBuzzer).toBe(true)
  })

  it('startles false starters and saddens a team without points', () => {
    expect(avatarCues(scored.moment.type === 'roundEffect' ? scored.moment.effect : {})).toEqual([
      { mood: 'sad', team: 'RED' },
      { mood: 'shocked', player: 'Ben' },
    ])
  })
})

describe('the reaction round on the phone', () => {
  it('shows the heat, the points of the round and the big button while waiting', () => {
    renderPhone(WAITING, Date.now() + 5_000)

    expect(screen.getByText('Durchgang 2 von 5')).toBeVisible()
    expect(screen.getByText('Runde: Rot 10 · Blau 0')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Reaktionsknopf: Warten …' })).toBeVisible()
  })

  it('shows the fastest on the podium and everybody else in the ranking', () => {
    renderPhone(SCORED)

    const podium = within(screen.getByRole('list', { name: 'Siegertreppchen' }))
    expect(podium.getAllByRole('listitem').map((place) => place.textContent)).toEqual([
      'Carla (Blau)241 ms+101.',
      'Anna (Rot)312 ms2.',
    ])

    const rows = within(screen.getByRole('list', { name: 'Rangliste' })).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual([
      '–Ben (Rot)zu früh',
      '–Dirk (Blau)keine Zeit',
    ])
    expect(screen.getByText('Am schnellsten: Carla · Punkte für Team Blau')).toBeVisible()
    expect(screen.queryByRole('button', { name: /Reaktionsknopf/ })).toBeNull()
  })

  it('says so when nobody had a valid time', () => {
    renderPhone({
      ...SCORED,
      result: { ranking: SCORED.result!.ranking.slice(2), winners: [], points: {} },
    })

    expect(screen.getByText('Keine gültige Zeit – keine Punkte.')).toBeVisible()
  })
})

describe('the reaction round on the main screen', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'Date',
        'performance',
        'requestAnimationFrame',
        'cancelAnimationFrame',
      ],
    })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits without a button, then shows the signal with its sound and the hint to the phones', () => {
    const play = vi.fn()
    render(
      <PlaySoundContext value={play}>
        <reactionRound.SpectatorView content={WAITING} signalAt={Date.now() + 2_000} />
      </PlaySoundContext>,
    )
    expect(screen.getByText('Warten …')).toBeVisible()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText(/Das Signal kommt auch auf eurem Handy/)).toBeVisible()
    expect(play).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(2_020)
    })

    expect(screen.getByText('JETZT!')).toBeVisible()
    expect(play).toHaveBeenCalledWith('signal')
  })

  it('lets the ranking spring up when the heat is scored', () => {
    render(
      <ShowMomentsContext value={[scored]}>
        <reactionRound.SpectatorView content={SCORED} signalAt={null} />
      </ShowMomentsContext>,
    )

    const rows = within(screen.getByRole('list', { name: 'Rangliste' })).getAllByRole('listitem')
    expect(rows[0]).toHaveClass('motion-safe:animate-pop')
    expect(screen.getByText('Am schnellsten: Carla · Punkte für Team Blau')).toBeVisible()
  })
})
