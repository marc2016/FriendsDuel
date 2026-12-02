import { render, screen, within } from '@testing-library/react'
import { JoinPage } from './JoinPage'

describe('JoinPage', () => {
  it('stands on the studio stage', () => {
    render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })
})
