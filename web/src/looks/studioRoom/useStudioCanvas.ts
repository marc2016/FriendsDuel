import { useEffect, useRef } from 'react'
import { colourReader } from './StudioBackdrop'
import { prefersStillness } from './stillness'
import type { Canvas } from './studioRoom'

const FRAME_SECONDS = 1 / 12

export type PaintStudio = (
  context: Canvas,
  frame: {
    /** Seconds on the clock of the page. */
    now: number
    /** The viewer prefers a picture without movement. */
    still: boolean
    colourOf: (fill: string) => string
  },
) => void

/** A canvas on which `paint` draws the studio twelve times a second while the page is visible. */
export function useStudioCanvas(paint: PaintStudio) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    // jsdom has no canvas and says so loudly; the tests check the drawing on their own canvas.
    const context = /jsdom/.test(navigator.userAgent) ? null : canvas?.getContext('2d')
    if (!canvas || !context) return
    const colourOf = colourReader()
    const still = prefersStillness()
    let frame = 0
    let painted = -1
    const next = (millis: number) => {
      frame = requestAnimationFrame(next)
      const now = millis / 1000
      if (now - painted < FRAME_SECONDS || document.hidden) return
      painted = now
      paint(context, { now, still, colourOf })
    }
    frame = requestAnimationFrame(next)
    return () => cancelAnimationFrame(frame)
  }, [paint])
  return canvasRef
}
