import { act, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { RoundStartBand } from './RoundStartBand'

const SECOND_OF_THREE_ROUNDS_STARTED: NumberedShowMoment = {
  id: 1,
  moment: { type: 'roundStarted', number: 2, count: 3 },
}

function renderBand(showMoments: NumberedShowMoment[]) {
  return render(
    <ShowMomentsContext value={showMoments}>
      <RoundStartBand />
    </ShowMomentsContext>,
  )
}

describe('RoundStartBand', () => {
  it('announces which round of how many starts once the server reports its start', () => {
    renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

    expect(screen.getByTestId('round-start-band')).toHaveTextContent('RUNDE 2 von 3')
  })

  it('leaves the round after about two seconds', () => {
    vi.useFakeTimers()
    try {
      renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

      act(() => vi.advanceTimersByTime(2_000))

      expect(screen.queryByTestId('round-start-band')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('stays for its two seconds when the next view of the room empties the show moments', () => {
    vi.useFakeTimers()
    try {
      const band = renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

      band.rerender(
        <ShowMomentsContext value={[]}>
          <RoundStartBand />
        </ShowMomentsContext>,
      )
      act(() => vi.advanceTimersByTime(1_000))

      expect(screen.getByTestId('round-start-band')).toHaveTextContent('RUNDE 2 von 3')
    } finally {
      vi.useRealTimers()
    }
  })

  it('sets the countdown apart from the title as a round badge of its own', () => {
    renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

    expect(screen.getByTestId('countdown')).toHaveClass('rounded-full', 'border-gold')
  })

  it('lets every click through to the round beneath', () => {
    renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

    expect(screen.getByTestId('round-start-band')).toHaveClass('pointer-events-none')
  })

  it('counts down 3, 2, 1 only while animations are on', () => {
    renderBand([SECOND_OF_THREE_ROUNDS_STARTED])

    const countdown = within(screen.getByTestId('round-start-band')).getByTestId('countdown')
    expect(countdown).toHaveTextContent('321')
    expect(countdown).toHaveClass('motion-reduce:hidden')
  })
})
