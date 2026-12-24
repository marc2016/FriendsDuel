import { render } from '@testing-library/react'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { ERASER, ERASER_WIDTH, PEN_WIDTH, type Stroke } from '@/rounds/drawingGuess/strokes'

const line = (tool: string): Stroke => ({
  id: 0,
  tool,
  points: [
    [0, 0],
    [100, 100],
  ],
})

describe('the drawing board', () => {
  const widths: number[] = []

  beforeEach(() => {
    widths.length = 0
    const context = {
      lineWidth: 0,
      setTransform: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: () => widths.push(context.lineWidth),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as RenderingContext,
    )
  })

  it('draws the pens and the eraser in their own width', () => {
    render(<DrawingBoard strokes={[line('0'), line(ERASER)]} />)

    expect(widths).toEqual([PEN_WIDTH, ERASER_WIDTH])
  })

  it('draws the pens thicker where it is told to, but not the eraser', () => {
    render(<DrawingBoard strokes={[line('0'), line(ERASER)]} penScale={2} />)

    expect(widths).toEqual([PEN_WIDTH * 2, ERASER_WIDTH])
  })
})
