import { act, fireEvent, render, screen } from '@testing-library/react'
import type { RatingSettings } from '@/generated/messages'
import { SAVE_DELAY_MS } from './GamesSection'
import { RatingSetting } from './RatingSetting'

function renderSetting(ratings: RatingSettings) {
  const onSetRatingSettings = vi.fn()
  render(<RatingSetting ratings={ratings} onSetRatingSettings={onSetRatingSettings} />)
  return onSetRatingSettings
}

describe('RatingSetting', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('is switched on by the room admin and asks for the time only then', () => {
    const onSet = renderSetting({ asked: false, seconds: 8 })
    expect(screen.queryByLabelText('Anzeigedauer in Sekunden')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Spiele bewerten'))

    expect(onSet).toHaveBeenCalledExactlyOnceWith({ asked: true, seconds: 8 })
  })

  it('sends how long the pop-up is shown', () => {
    const onSet = renderSetting({ asked: true, seconds: 8 })

    fireEvent.change(screen.getByLabelText('Anzeigedauer in Sekunden'), { target: { value: '10' } })
    act(() => vi.advanceTimersByTime(SAVE_DELAY_MS))

    expect(onSet).toHaveBeenCalledExactlyOnceWith({ asked: true, seconds: 10 })
  })

  it('stays off when a time still waits to be sent', () => {
    const onSet = renderSetting({ asked: true, seconds: 8 })

    fireEvent.change(screen.getByLabelText('Anzeigedauer in Sekunden'), { target: { value: '10' } })
    fireEvent.click(screen.getByLabelText('Spiele bewerten'))
    act(() => vi.advanceTimersByTime(SAVE_DELAY_MS))

    expect(onSet).toHaveBeenLastCalledWith({ asked: false, seconds: 10 })
  })
})
