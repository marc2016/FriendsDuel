import { act, render, screen } from '@testing-library/react'
import { UncoveredAnswers } from './UncoveredAnswers'

const suspense = {
  answers: [
    { nickname: 'Anna', team: 'RED' as const, text: '800' },
    { nickname: 'Ben', team: 'BLUE' as const, text: '3000' },
  ],
  millisPerAnswer: 1500,
}

describe('UncoveredAnswers', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('uncovers one answer after the other', () => {
    render(<UncoveredAnswers suspense={suspense} label="Schätzungen" />)
    const [anna, ben] = screen.getAllByRole('listitem')
    expect(anna).toHaveTextContent('Anna800')
    expect(ben).toHaveTextContent('noch verdeckt')
    expect(ben).not.toHaveTextContent('3000')

    act(() => void vi.advanceTimersByTime(1500))

    expect(ben).toHaveTextContent('Ben3000')
  })

  it('writes the answers as the game wants them', () => {
    render(
      <UncoveredAnswers suspense={suspense} label="Schätzungen" shown={(text) => `${text} km`} />,
    )

    expect(screen.getByText('800 km')).toBeInTheDocument()
  })
})
