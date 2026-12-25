import { useEffect, useRef } from 'react'
import type { PixelFlag } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

// The size of every flag, as in PixelFlag.java.
const COLUMNS = 24
const ROWS = 18

export function FlagPicture({ flag, className }: { flag: PixelFlag; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const soft = useLook() === 'animated'
  useEffect(() => {
    drawPicture(canvas.current, { width: COLUMNS, height: ROWS }, soft, (context) => {
      context.clearRect(0, 0, COLUMNS, ROWS)
      for (const [at, pixel] of [...flag.pixels].entries()) {
        if (pixel === '.') continue
        context.fillStyle = flag.colours[parseInt(pixel, 36)]
        context.fillRect(at % COLUMNS, Math.floor(at / COLUMNS), 1, 1)
      }
    })
  }, [flag, soft])
  return (
    <canvas
      ref={canvas}
      width={COLUMNS}
      height={ROWS}
      role="img"
      aria-label="Flagge"
      className={cn('pixel-picture shrink-0', className)}
      style={{ aspectRatio: COLUMNS / ROWS }}
    />
  )
}
