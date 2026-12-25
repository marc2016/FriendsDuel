import { useEffect, useRef } from 'react'
import type { Extra } from '@/generated/messages'
import { drawExtra, extraSize } from '@/looks/pixelRace/carArt'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

export function ExtraPicture({ extra, className }: { extra: Extra; className?: string }) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)
  const { width, height } = extraSize(extra)

  useEffect(() => {
    drawPicture(canvas.current, { width, height }, look === 'animated', (context) => {
      drawExtra((x, y, wide, high, colour) => {
        context.fillStyle = colour
        context.fillRect(x, y, wide, high)
      }, extra)
    })
  }, [look, extra, width, height])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      width={width}
      height={height}
      className={`object-contain pixel-picture ${className ?? ''}`}
    />
  )
}
