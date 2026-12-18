import { render, screen, within } from '@testing-library/react'
import { NumberLine } from './NumberLine'
import { HAMBURG_REVEALED } from './fixtures'

const estimates = HAMBURG_REVEALED.reveal!.estimates

describe('NumberLine', () => {
  it('shows every estimate with its name and number and the right number with its unit', () => {
    render(<NumberLine answer={2500} unit="Brücken" estimates={estimates} />)

    const marks = within(screen.getByRole('list', { name: 'Schätzungen und richtige Zahl' }))
      .getAllByRole('listitem')
      .map((mark) => mark.textContent)
    expect(marks).toEqual([
      'Anna: 800',
      'Carla: 1.500',
      'Dirk: 2.200',
      'Richtige Zahl: 2.500 Brücken',
      'Ben: 3.000',
    ])
    expect(screen.getByRole('figure', { name: 'Zahlenstrahl' })).toHaveAttribute(
      'data-scale',
      'linear',
    )
  })

  it('marks the closest estimate and colours names by team', () => {
    render(<NumberLine answer={2500} unit="Brücken" estimates={estimates} />)

    const dirk = screen.getByText('Dirk').closest('li')!
    expect(dirk).toHaveAttribute('data-closest', 'true')
    expect(screen.getByText('Dirk')).toHaveClass('text-team-blue-soft')
    expect(screen.getByText('Anna')).toHaveClass('text-team-red-soft')
  })

  it('switches to a logarithmic axis when the numbers span more than a factor of 100', () => {
    render(
      <NumberLine
        answer={2500}
        unit="Brücken"
        estimates={[
          { ...estimates[0], value: 1_000_000 },
          { ...estimates[1], value: 3 },
        ]}
      />,
    )

    expect(screen.getByRole('figure', { name: 'Zahlenstrahl' })).toHaveAttribute(
      'data-scale',
      'logarithmic',
    )
    expect(screen.getByText('logarithmische Achse')).toBeInTheDocument()
  })

  it('writes years without points', () => {
    render(<NumberLine answer={1810} unit="Jahr" estimates={[{ ...estimates[0], value: 1850 }]} />)

    expect(screen.getByTestId('answer-mark')).toHaveTextContent('Richtige Zahl: 1810')
    expect(screen.getByText('1850')).toBeInTheDocument()
  })

  it('lets the marks drop one after the other with the right number last while the reveal is fresh', () => {
    const { rerender } = render(<NumberLine answer={2500} unit="Brücken" estimates={estimates} />)
    expect(screen.getByTestId('answer-mark')).not.toHaveClass('motion-safe:animate-pop')

    rerender(<NumberLine answer={2500} unit="Brücken" estimates={estimates} dropping={1} />)

    expect(screen.getByText('Anna').closest('li')!.style.getPropertyValue('--drop-delay')).toBe(
      '0ms',
    )
    expect(screen.getByText('Ben').closest('li')!.style.getPropertyValue('--drop-delay')).toBe(
      '750ms',
    )
    expect(screen.getByTestId('answer-mark')!.style.getPropertyValue('--drop-delay')).toBe('1000ms')
    expect(screen.getByTestId('answer-mark')).toHaveClass('motion-safe:animate-pop')
  })
})
