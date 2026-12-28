import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { GameRatingView } from '@/generated/messages'
import { GameRatingPopup } from './GameRatingPopup'
import { roomInRound } from '@/test/roomInRound'

function renderPopup(rating: GameRatingView | null) {
  const onRate = vi.fn()
  render(
    <GameRatingPopup room={{ ...roomInRound(), rating }} serverClockOffset={0} onRate={onRate} />,
  )
  return onRate
}

describe('GameRatingPopup', () => {
  it('shows nothing while there is no game to rate', () => {
    renderPopup(null)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends the stars the player taps and shows the time left', async () => {
    const onRate = renderPopup(openRating())

    expect(screen.getByRole('dialog', { name: /^Wie war „/ })).toBeInTheDocument()
    expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('8 s')
    await userEvent.click(screen.getByRole('button', { name: '4 Sterne' }))

    expect(onRate).toHaveBeenCalledExactlyOnceWith(4)
  })

  it('lets the player go without rating', async () => {
    const onRate = renderPopup(openRating())

    await userEvent.click(screen.getByRole('button', { name: 'Nicht bewerten' }))

    expect(onRate).toHaveBeenCalledExactlyOnceWith(null)
  })
})

function openRating(): GameRatingView {
  const now = Date.now()
  return { roundType: 'estimationDuel', startedAt: now, endsAt: now + 8_000 }
}
