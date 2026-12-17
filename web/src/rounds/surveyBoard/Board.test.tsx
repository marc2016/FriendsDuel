import { render, screen, within } from '@testing-library/react'
import type { SurveyBoardSlot } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import type { LookId } from '@/looks/looks'
import { Board, StudioBoard } from '@/rounds/surveyBoard/Board'

const SLOTS: SurveyBoardSlot[] = [
  { position: 1, revealed: true, scored: true, text: 'Kaffee kochen', points: 34 },
  { position: 2, revealed: false, scored: false, text: null, points: null },
]

const BOARDS = { phone: Board, tv: StudioBoard }

function slotsOn(screenName: keyof typeof BOARDS, look: LookId) {
  const ShownBoard = BOARDS[screenName]
  render(
    <LookOfTheScreen look={look}>
      <ShownBoard slots={SLOTS} />
    </LookOfTheScreen>,
  )
  return within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
}

describe.each(['primetime', 'comic-pop'] as const)('the board in %s', (look) => {
  it.each(['phone', 'tv'] as const)(
    'shows a hidden answer on the %s only with its number on a plate of its own',
    (screenName) => {
      const hidden = slotsOn(screenName, look)[1]

      expect(hidden).toHaveTextContent(/^2$/)
      expect(within(hidden).getByText('2')).toHaveClass('slot-number')
    },
  )
  it.each(['phone', 'tv'] as const)(
    'shows a revealed answer on the %s with number, text and its points on a field of their own',
    (screenName) => {
      const revealed = slotsOn(screenName, look)[0]

      expect(within(revealed).getByText('1')).toHaveClass('slot-number')
      expect(within(revealed).getByText('Kaffee kochen')).toBeInTheDocument()
      expect(within(revealed).getByText('34')).toHaveClass('slot-points')
    },
  )
})
