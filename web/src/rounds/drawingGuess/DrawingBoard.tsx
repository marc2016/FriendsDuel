import { useEffect, useRef, type PointerEventHandler } from 'react'
import { cn } from '@/lib/utils'
import {
  colourOf,
  ERASER,
  ERASER_WIDTH,
  PAPER,
  PEN_WIDTH,
  SHEET_HEIGHT,
  SHEET_WIDTH,
  type Stroke,
} from '@/rounds/drawingGuess/strokes'

type DrawingBoardProps = {
  strokes: readonly Stroke[]
  className?: string
  label?: string
  /** How much thicker the pens draw, for a small sheet that is seen from afar. */
  penScale?: number
  onPointerDown?: PointerEventHandler<HTMLCanvasElement>
  onPointerMove?: PointerEventHandler<HTMLCanvasElement>
  onPointerUp?: PointerEventHandler<HTMLCanvasElement>
}

function paint(canvas: HTMLCanvasElement, strokes: readonly Stroke[], penScale: number) {
  const context = canvas.getContext('2d')
  if (!context) {
    return
  }
  const scale = canvas.width / SHEET_WIDTH
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.fillStyle = PAPER
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  for (const { tool, points } of strokes) {
    if (points.length === 0) {
      continue
    }
    const width = tool === ERASER ? ERASER_WIDTH : PEN_WIDTH * penScale
    context.strokeStyle = colourOf(tool)
    context.fillStyle = colourOf(tool)
    if (points.length === 1) {
      context.beginPath()
      context.arc(points[0][0], points[0][1], width / 2, 0, Math.PI * 2)
      context.fill()
      continue
    }
    context.lineWidth = width
    context.beginPath()
    context.moveTo(points[0][0], points[0][1])
    for (const [x, y] of points.slice(1)) {
      context.lineTo(x, y)
    }
    context.stroke()
  }
}

/** A white sheet in 4 : 3 that shows the strokes, as large as its container allows. */
export function DrawingBoard({
  strokes,
  className,
  label,
  penScale = 1,
  ...pointer
}: DrawingBoardProps) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element) {
      return
    }
    const fit = () => {
      const width = Math.max(1, Math.round(element.clientWidth * (window.devicePixelRatio || 1)))
      const height = Math.round((width * SHEET_HEIGHT) / SHEET_WIDTH)
      if (element.width !== width || element.height !== height) {
        element.width = width
        element.height = height
      }
      paint(element, strokes, penScale)
    }
    fit()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    return () => observer.disconnect()
  }, [strokes, penScale])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label ?? 'Zeichnung'}
      data-testid="drawing-board"
      data-strokes={strokes.length}
      data-points={strokes.reduce((sum, stroke) => sum + stroke.points.length, 0)}
      className={cn('frame block aspect-[4/3] w-full touch-none select-none', className)}
      style={{ backgroundColor: PAPER }}
      {...pointer}
    />
  )
}
