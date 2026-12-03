import { act, render, screen } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { TeamView } from '@/generated/messages'
import { ScoreCorrectionNotice } from './ScoreCorrectionNotice'

const TEAMS: TeamView[] = [
  { id: 'RED', name: 'Rot', players: [] },
  { id: 'BLUE', name: 'Blau', players: [] },
]

const RED_CORRECTED_BY_20: NumberedShowMoment = {
  id: 1,
  moment: { type: 'scoreCorrected', team: 'RED', amount: 20 },
}

function renderNotice(showMoments: NumberedShowMoment[]) {
  return render(
    <ShowMomentsContext value={showMoments}>
      <ScoreCorrectionNotice teams={TEAMS} />
    </ShowMomentsContext>,
  )
}

describe('ScoreCorrectionNotice', () => {
  it('tells which team was corrected by how much in the colour of that team', () => {
    renderNotice([RED_CORRECTED_BY_20])

    const notice = screen.getByRole('status')
    expect(notice).toHaveTextContent('Punkte korrigiert: Rot +20')
    expect(notice).toHaveClass('[--team:var(--team-red)]')
  })

  it('writes a deduction with a real minus sign', () => {
    renderNotice([{ id: 1, moment: { type: 'scoreCorrected', team: 'BLUE', amount: -20 } }])

    expect(screen.getByRole('status')).toHaveTextContent('Punkte korrigiert: Blau −20')
  })

  it('leaves after about four seconds', () => {
    vi.useFakeTimers()
    try {
      renderNotice([RED_CORRECTED_BY_20])

      act(() => vi.advanceTimersByTime(3_900))
      expect(screen.getByRole('status')).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(100))

      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets every click through to the page beneath', () => {
    renderNotice([RED_CORRECTED_BY_20])

    expect(screen.getByRole('status')).toHaveClass('pointer-events-none')
  })

  it('is large on the television and normal on a phone', () => {
    const notice = renderNotice([RED_CORRECTED_BY_20])
    expect(screen.getByRole('status')).not.toHaveClass('lg:text-5xl')

    notice.rerender(
      <ShowMomentsContext value={[RED_CORRECTED_BY_20]}>
        <ScoreCorrectionNotice teams={TEAMS} large />
      </ShowMomentsContext>,
    )

    expect(screen.getByRole('status')).toHaveClass('lg:text-5xl')
  })

  it('lies above the open settings menu so that the room admin sees it too', () => {
    renderNotice([RED_CORRECTED_BY_20])

    expect(screen.getByRole('status')).toHaveClass('z-60')
  })

  it('starts below the title row of the settings menu on a phone', () => {
    renderNotice([RED_CORRECTED_BY_20])

    expect(screen.getByRole('status')).toHaveClass('top-20', 'lg:top-10', 'z-60')
  })
})
