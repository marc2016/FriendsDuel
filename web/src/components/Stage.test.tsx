import { render, screen, within } from '@testing-library/react'
import { Stage } from './Stage'

describe('Stage', () => {
  it('puts the page under three spotlights and onto a stage floor', () => {
    render(
      <Stage>
        <p>Auftritt</p>
      </Stage>,
    )

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByText('Auftritt')).toBeInTheDocument()
    expect(within(stage).getAllByTestId('spotlight')).toHaveLength(3)
    expect(within(stage).getByTestId('stage-floor')).toBeInTheDocument()
  })
})
