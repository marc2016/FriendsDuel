import { render, screen, within } from '@testing-library/react'
import { LookContext } from '@/looks/lookContext'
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

  it('shows a backdrop of its own, such as the studio, in Pixel', () => {
    render(
      <Stage backdrop={<div data-testid="own-backdrop" />}>
        <p>Auftritt</p>
      </Stage>,
    )

    expect(screen.getByTestId('own-backdrop')).toBeInTheDocument()
    expect(screen.queryByTestId('look-backdrop')).not.toBeInTheDocument()
  })

  it('keeps the valley of Trickfilm in place of the pixel studio', () => {
    render(
      <LookContext value="animated">
        <Stage backdrop={<div data-testid="own-backdrop" />}>
          <p>Auftritt</p>
        </Stage>
      </LookContext>,
    )

    expect(screen.queryByTestId('own-backdrop')).not.toBeInTheDocument()
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'animated')
  })
})
