import { act, render, screen } from '@testing-library/react'
import { ExampleClip } from '@/rounds/pictureWhispers/ExampleClip'

describe('the example of picture whispers', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('goes from the passing over a growing chain to its votes', () => {
    vi.useFakeTimers()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<ExampleClip />)

    expect(screen.getByRole('heading', { name: 'Zeichnen und beschreiben!' })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole('heading', { name: 'Das war am lustigsten!' })).toBeInTheDocument()
  })
})
