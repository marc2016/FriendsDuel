import { useEffect, useRef } from 'react'
import { prefersStillness } from '@/looks/studioRoom/stillness'
import { paintMovingSkyline, paintStillSkyline, paintWater, type Skyline } from './skyline'

const FRAME_SECONDS = 1 / 12
/** The moment a still picture shows: signs and windows lit, the airship in the sky. */
const STILL_MOMENT = 4
const SMALLEST_PIXEL = 3
const ROWS = 300

type StillPicture = { canvas: HTMLCanvasElement; skyline: Skyline }

/** How many art pixels fill a window, with pixels that grow with it, so that a TV shows the same city. */
export function artSize(width: number, height: number) {
  const pixel = Math.max(SMALLEST_PIXEL, Math.round(height / ROWS))
  return {
    width: Math.max(1, Math.ceil(width / pixel)),
    height: Math.max(1, Math.ceil(height / pixel)),
  }
}

// Every page has its own backdrop; the last still picture stays for the next one.
let latest: StillPicture | undefined

function stillPicture(width: number, height: number): StillPicture | undefined {
  if (latest?.canvas.width === width && latest.canvas.height === height) return latest
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return undefined
  return (latest = { canvas, skyline: paintStillSkyline(context, width, height) })
}

/** A canvas with the city, moving twelve times a second while the page is visible, unless `still`. */
export function useSkylineCanvas(still: boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    // jsdom has no canvas and says so loudly; the tests check the drawing on their own canvas.
    const context = /jsdom/.test(navigator.userAgent) ? null : canvas?.getContext('2d')
    if (!canvas || !context) return
    const motionless = still || prefersStillness()
    let picture: StillPicture | undefined
    let frame = 0
    let painted = -1

    const paint = (time: number) => {
      if (!picture) return
      const { skyline } = picture
      context.drawImage(picture.canvas, 0, 0)
      paintMovingSkyline(context, skyline, time)
      paintWater(context, skyline, time, (from, to, aside) =>
        context.drawImage(canvas, 0, from, skyline.width, 1, aside, to, skyline.width, 1),
      )
    }
    const next = (millis: number) => {
      frame = requestAnimationFrame(next)
      const now = millis / 1000
      if (now - painted < FRAME_SECONDS || document.hidden) return
      painted = now
      paint(now)
    }
    const fit = () => {
      const size = artSize(canvas.clientWidth, canvas.clientHeight)
      if (picture?.canvas.width === size.width && picture.canvas.height === size.height) return
      picture = stillPicture(size.width, size.height)
      canvas.width = size.width
      canvas.height = size.height
      paint(motionless ? STILL_MOMENT : performance.now() / 1000)
    }

    fit()
    const resizes = new ResizeObserver(fit)
    resizes.observe(canvas)
    if (!motionless) frame = requestAnimationFrame(next)
    return () => {
      resizes.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [still])
  return canvasRef
}
