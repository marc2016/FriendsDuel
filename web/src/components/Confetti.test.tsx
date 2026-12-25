import { act, render, screen } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { Confetti } from './Confetti'

const RED_WON: NumberedShowMoment = { id: 1, moment: { type: 'eveningFinished', winner: 'RED' } }

function renderConfetti(showMoments: NumberedShowMoment[]) {
  return render(
    <ShowMomentsContext value={showMoments}>
      <Confetti />
    </ShowMomentsContext>,
  )
}

function coloursOfThePieces() {
  return new Set(
    screen
      .getAllByTestId('confetti-piece')
      .map((piece) => [...piece.classList].find((name) => name.startsWith('[--'))),
  )
}

describe('Confetti', () => {
  it('rains about 80 pieces in gold and the colour of the winner once the server reports the end of the evening', () => {
    renderConfetti([RED_WON])

    expect(screen.getAllByTestId('confetti-piece')).toHaveLength(80)
    expect(coloursOfThePieces()).toEqual(
      new Set(['[--piece:var(--gold)]', '[--team:var(--team-red)]']),
    )
  })

  it('rains in gold and both team colours for a draw', () => {
    renderConfetti([{ id: 1, moment: { type: 'eveningFinished', winner: null } }])

    expect(coloursOfThePieces()).toEqual(
      new Set(['[--piece:var(--gold)]', '[--team:var(--team-red)]', '[--team:var(--team-blue)]']),
    )
  })

  it('falls once the winners have the trophy and ends after about four seconds, even when the next view of the room arrives meanwhile', () => {
    vi.useFakeTimers()
    try {
      const confetti = renderConfetti([RED_WON])

      confetti.rerender(
        <ShowMomentsContext value={[]}>
          <Confetti />
        </ShowMomentsContext>,
      )
      act(() => vi.advanceTimersByTime(6_900))
      const pieces = screen.getAllByTestId('confetti-piece')
      expect(pieces).toHaveLength(80)
      expect(Math.min(...pieces.map((piece) => parseInt(piece.style.animationDelay)))).toBe(3_000)
      act(() => vi.advanceTimersByTime(100))

      expect(screen.queryByTestId('confetti-piece')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('does not fall while animations are off', () => {
    renderConfetti([RED_WON])

    expect(screen.getByTestId('confetti')).toHaveClass('motion-reduce:hidden')
  })
})
