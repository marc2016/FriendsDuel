import { useEffect, useRef } from 'react'
import type { Extra } from '@/generated/messages'
import { drawExtra, extraSize } from '@/looks/pixelRace/carArt'

export function ExtraPicture({ extra, className }: { extra: Extra; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { width, height } = extraSize(extra)

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) {
      return
    }
    context.clearRect(0, 0, width, height)
    drawExtra((x, y, wide, high, colour) => {
      context.fillStyle = colour
      context.fillRect(x, y, wide, high)
    }, extra)
  }, [extra, width, height])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      width={width}
      height={height}
      className={`object-contain [image-rendering:pixelated] ${className ?? ''}`}
    />
  )
}
