import { render, screen, within } from '@testing-library/react'
import { Stage } from './Stage'

describe('Stage', () => {
  it('puts the page in front of the stage backdrop of the default look Pixel from the look list', () => {
    render(
      <Stage>
        <p>Auftritt</p>
      </Stage>,
    )

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByText('Auftritt')).toBeInTheDocument()
    expect(within(stage).getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'pixel')
  })
})
