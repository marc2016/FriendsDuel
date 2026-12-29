import { InBar } from '@/components/InBar'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import {
  ERASER,
  MAX_POINTS_PER_PIECE,
  mergedStrokes,
  PEN_COLOURS,
  pieceText,
  SHEET_HEIGHT,
  SHEET_WIDTH,
  type Point,
  type Stroke,
} from '@/rounds/drawingGuess/strokes'

/** How often the pad sends the new points of a stroke while the finger is down. */
export const SEND_EVERY_MILLIS = 60
const MIN_STEP = 2

type DrawingPadProps = {
  pictureNumber: number
  fromServer: readonly Stroke[]
  onPiece: (text: string) => void
  /** Without it the pad has no button to clear the sheet. */
  onClear?: () => void
  /** Takes the last stroke back; without it the pad has no button for that. */
  onUndo?: () => void
  problem?: string
  sendEveryMillis?: number
  /** Further controls of the game, in one row with the tools. */
  children?: ReactNode
}

type Drawing = { id: number; tool: string; points: Point[]; unsent: Point[] }

/**
 * The drawer's sheet: draws at once on the own device and sends the new points of the stroke
 * every 60 milliseconds as a piece of the stroke, or as often as `sendEveryMillis` says.
 */
export function DrawingPad({
  pictureNumber,
  fromServer,
  onPiece,
  onClear,
  onUndo,
  problem,
  sendEveryMillis = SEND_EVERY_MILLIS,
  children,
}: DrawingPadProps) {
  const [tool, setTool] = useState<string>(PEN_COLOURS[0].tool)
  const [own, setOwn] = useState<{ picture: number; strokes: Stroke[] }>({
    picture: pictureNumber,
    strokes: [],
  })
  // Remembered by number, so that an older view of the server does not bring a stroke back.
  const [undone, setUndone] = useState<{ picture: number; ids: number[] }>({
    picture: pictureNumber,
    ids: [],
  })
  const drawing = useRef<Drawing | null>(null)
  const sendPiece = useRef(onPiece)
  useEffect(() => {
    sendPiece.current = onPiece
  }, [onPiece])

  const ownStrokes = own.picture === pictureNumber ? own.strokes : []
  const undoneIds = undone.picture === pictureNumber ? undone.ids : []
  const shown = mergedStrokes(fromServer, ownStrokes).filter(({ id }) => !undoneIds.includes(id))

  const flush = () => {
    const current = drawing.current
    if (!current || current.unsent.length === 0) {
      return
    }
    for (let at = 0; at < current.unsent.length; at += MAX_POINTS_PER_PIECE) {
      sendPiece.current(
        pieceText(current.id, current.tool, current.unsent.slice(at, at + MAX_POINTS_PER_PIECE)),
      )
    }
    current.unsent = []
  }

  useEffect(() => {
    const sending = setInterval(flush, sendEveryMillis)
    return () => clearInterval(sending)
  }, [sendEveryMillis])

  const pointOf = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect()
    return [
      Math.round(((event.clientX - box.left) / Math.max(1, box.width)) * SHEET_WIDTH),
      Math.round(((event.clientY - box.top) / Math.max(1, box.height)) * SHEET_HEIGHT),
    ]
  }

  const addPoint = (point: Point) => {
    const current = drawing.current
    if (!current) {
      return
    }
    const previous = current.points.at(-1)
    if (previous && Math.hypot(previous[0] - point[0], previous[1] - point[1]) < MIN_STEP) {
      return
    }
    current.points = [...current.points, point]
    current.unsent.push(point)
    const stroke: Stroke = { id: current.id, tool: current.tool, points: current.points }
    setOwn((before) => {
      const strokes = before.picture === pictureNumber ? before.strokes : []
      const others = strokes.filter((known) => known.id !== stroke.id)
      return { picture: pictureNumber, strokes: [...others, stroke] }
    })
  }

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const highest = Math.max(0, ...undoneIds, ...shown.map((stroke) => stroke.id))
    drawing.current = { id: highest + 1, tool, points: [], unsent: [] }
    addPoint(pointOf(event))
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (drawing.current) {
      addPoint(pointOf(event))
    }
  }

  const end = () => {
    flush()
    drawing.current = null
  }

  const clear = () => {
    end()
    setOwn({ picture: pictureNumber, strokes: [] })
    onClear?.()
  }

  const undo = () => {
    end()
    setUndone({ picture: pictureNumber, ids: [...undoneIds, shown.at(-1)!.id] })
    onUndo?.()
  }

  return (
    <div className="flex flex-col gap-2">
      <DrawingBoard
        strokes={shown}
        label="Deine Zeichenfläche"
        className="cursor-crosshair"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
      />
      {problem && <Problem>{problem}</Problem>}
      <InBar>
        <div
          role="toolbar"
          aria-label="Werkzeuge"
          className="drawing-tools flex flex-wrap items-center gap-2 sideways:gap-1.5"
        >
          {PEN_COLOURS.map((pen) => (
            <button
              key={pen.tool}
              type="button"
              aria-label={pen.name}
              aria-pressed={tool === pen.tool}
              onClick={() => setTool(pen.tool)}
              className={cn(
                'size-10 border-2 sideways:size-9 md:size-8 border-[var(--outline)]',
                tool === pen.tool && 'outline-4 outline-offset-2 outline-[var(--gold)]',
              )}
              style={{ backgroundColor: pen.colour }}
            />
          ))}
          <Button
            type="button"
            variant={tool === ERASER ? 'default' : 'secondary'}
            aria-pressed={tool === ERASER}
            onClick={() => setTool(ERASER)}
          >
            Radierer
          </Button>
          {onUndo && (
            <Button type="button" variant="secondary" disabled={shown.length === 0} onClick={undo}>
              Zurück
            </Button>
          )}
          {onClear && (
            <Button type="button" variant="danger" onClick={clear}>
              Alles löschen
            </Button>
          )}
          {children}
        </div>
      </InBar>
    </div>
  )
}
