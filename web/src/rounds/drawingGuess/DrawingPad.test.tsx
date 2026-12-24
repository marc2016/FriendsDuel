import { act, fireEvent, render, screen } from '@testing-library/react'
import { DrawingPad } from '@/rounds/drawingGuess/DrawingPad'
import { strokesOf } from '@/rounds/drawingGuess/strokes'

const pad = () => screen.getByRole('img', { name: 'Deine Zeichenfläche' })

describe('the drawing pad', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sends a running stroke as often as it is told to', () => {
    const onPiece = vi.fn()
    render(<DrawingPad pictureNumber={1} fromServer={[]} onPiece={onPiece} sendEveryMillis={300} />)

    fireEvent.pointerDown(pad(), { clientX: 0, clientY: 0 })
    act(() => vi.advanceTimersByTime(299))
    expect(onPiece).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))

    expect(onPiece).toHaveBeenCalledExactlyOnceWith('1:0:0000')
  })

  it('offers to clear the sheet only where that is wanted', () => {
    const { rerender } = render(
      <DrawingPad pictureNumber={1} fromServer={[]} onPiece={vi.fn()} onClear={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Alles löschen' })).toBeInTheDocument()

    rerender(<DrawingPad pictureNumber={1} fromServer={[]} onPiece={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Alles löschen' })).not.toBeInTheDocument()
  })

  it('takes the last stroke back, even if an older view of the server still has it', () => {
    const onUndo = vi.fn()
    const strokes = strokesOf(['1:0:0a0b', '2:3:0c0d'])
    const { rerender } = render(
      <DrawingPad pictureNumber={1} fromServer={strokes} onPiece={vi.fn()} onUndo={onUndo} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Zurück' }))

    expect(onUndo).toHaveBeenCalledOnce()
    expect(pad()).toHaveAttribute('data-strokes', '1')
    rerender(
      <DrawingPad pictureNumber={1} fromServer={[...strokes]} onPiece={vi.fn()} onUndo={onUndo} />,
    )
    expect(pad()).toHaveAttribute('data-strokes', '1')
  })

  it('never gives the number of a stroke taken back to a new one', () => {
    const onPiece = vi.fn()
    render(
      <DrawingPad
        pictureNumber={1}
        fromServer={strokesOf(['1:0:0a0b', '2:3:0c0d'])}
        onPiece={onPiece}
        onUndo={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Zurück' }))

    fireEvent.pointerDown(pad(), { clientX: 0, clientY: 0 })
    fireEvent.pointerUp(pad())

    expect(onPiece).toHaveBeenCalledExactlyOnceWith('3:0:0000')
    expect(pad()).toHaveAttribute('data-strokes', '2')
  })

  it('has nothing to take back on an empty sheet', () => {
    render(<DrawingPad pictureNumber={1} fromServer={[]} onPiece={vi.fn()} onUndo={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Zurück' })).toBeDisabled()
  })
})
