import { act, render, screen } from '@testing-library/react'
import { ShowMomentsContext, type ShowMoment } from '@/connection/showMoments'
import type { RoundEffectOccurred } from '@/generated/messages'
import { ApplauseSign } from './ApplauseSign'

const survey = (effect: Record<string, unknown>) =>
  ({ type: 'roundEffect', roundType: 'surveyBoard', effect }) as unknown as RoundEffectOccurred
const FOUND = survey({ type: 'revealed', position: 1, scored: true })
const STRUCK = survey({ type: 'struck', team: 'RED', count: 1 })

function renderSign(...moments: ShowMoment[]) {
  return render(
    <ShowMomentsContext value={moments.map((moment, index) => ({ id: index + 1, moment }))}>
      <ApplauseSign large={false} />
    </ShowMomentsContext>,
  )
}

describe('ApplauseSign', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is dark without points and at a mistake', () => {
    renderSign(STRUCK)

    expect(screen.queryByTestId('applause-sign')).not.toBeInTheDocument()
  })

  it('is lit for three and a half seconds when somebody gets points', () => {
    vi.useFakeTimers()
    renderSign(FOUND)

    act(() => vi.advanceTimersByTime(3_400))
    expect(screen.getByTestId('applause-sign')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(100))
    expect(screen.queryByTestId('applause-sign')).not.toBeInTheDocument()
  })

  it('stays lit longer at the end of a round', () => {
    vi.useFakeTimers()
    renderSign({ type: 'scoreChanged', team: 'RED', points: 10 })

    act(() => vi.advanceTimersByTime(5_900))
    expect(screen.getByTestId('applause-sign')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(100))
    expect(screen.queryByTestId('applause-sign')).not.toBeInTheDocument()
  })
})
