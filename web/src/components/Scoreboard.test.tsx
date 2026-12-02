import { act, render, screen, within } from '@testing-library/react'
import { EntrancesContext, NO_ENTRANCES } from '@/connection/entrances'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { TeamScoreView } from '@/generated/messages'
import { Scoreboard } from './Scoreboard'

function scoresWithRedAt(points: number): TeamScoreView[] {
  return [
    { team: 'RED', name: 'Rot', points },
    { team: 'BLUE', name: 'Blau', points: 0 },
  ]
}

function scoreboard(scores: TeamScoreView[], showMoments: NumberedShowMoment[] = []) {
  return (
    <ShowMomentsContext value={showMoments}>
      <Scoreboard scores={scores} />
    </ShowMomentsContext>
  )
}

function digitsOfRed() {
  return screen.getByRole('group', { name: 'Rot 30' }).querySelector('.tabular-nums')
}

const RED_AT_30_REPORTED: NumberedShowMoment = {
  id: 1,
  moment: { type: 'scoreChanged', team: 'RED', points: 30 },
}

function shownPointsOfRed() {
  return Number(digitsOfRed()!.textContent)
}

describe('Scoreboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('names the new points at once while its digits still show the points shown last', () => {
    const board = render(scoreboard(scoresWithRedAt(10)))

    board.rerender(scoreboard(scoresWithRedAt(30)))

    expect(digitsOfRed()).toHaveTextContent('10')
  })

  it('counts up from the points shown last to the new points once their change is reported', () => {
    const board = render(scoreboard(scoresWithRedAt(10)))
    board.rerender(scoreboard(scoresWithRedAt(30)))

    board.rerender(scoreboard(scoresWithRedAt(30), [RED_AT_30_REPORTED]))
    act(() => vi.advanceTimersByTime(400))

    expect(shownPointsOfRed()).toBeGreaterThan(10)
    expect(shownPointsOfRed()).toBeLessThan(30)
    act(() => vi.advanceTimersByTime(600))
    expect(shownPointsOfRed()).toBe(30)
  })
  it('shows the new points at once while animations are off', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    }))
    const board = render(scoreboard(scoresWithRedAt(10)))

    board.rerender(scoreboard(scoresWithRedAt(30)))

    expect(shownPointsOfRed()).toBe(30)
  })
  it('shows the new points of a view whose change is never reported, as after reconnecting', () => {
    const board = render(scoreboard(scoresWithRedAt(10)))

    board.rerender(scoreboard(scoresWithRedAt(30)))
    act(() => vi.advanceTimersByTime(1_000))

    expect(shownPointsOfRed()).toBe(30)
  })
  it('puts the winner under a spotlight in a frame of stage lights with a trophy', () => {
    render(<Scoreboard scores={scoresWithRedAt(30)} winner="RED" />)

    const red = screen.getByRole('group', { name: 'Rot 30' })
    expect(within(red).getByTestId('stage-lights')).toBeInTheDocument()
    expect(within(red).getByTestId('winner-spotlight')).toBeInTheDocument()
    expect(within(red).getByRole('img', { name: 'Pokal' })).toBeInTheDocument()
    const blue = screen.getByRole('group', { name: 'Blau 0' })
    expect(within(blue).queryByTestId('stage-lights')).not.toBeInTheDocument()
  })
  it('counts up from the points of the view before when it appears with the page of the next phase', () => {
    render(
      <EntrancesContext value={{ ...NO_ENTRANCES, pointsBefore: { RED: 10, BLUE: 0 } }}>
        {scoreboard(scoresWithRedAt(30), [RED_AT_30_REPORTED])}
      </EntrancesContext>,
    )

    expect(shownPointsOfRed()).toBe(10)
    act(() => vi.advanceTimersByTime(400))
    expect(shownPointsOfRed()).toBeGreaterThan(10)
    expect(shownPointsOfRed()).toBeLessThan(30)
  })
})
