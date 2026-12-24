import { useEffect, useRef } from 'react'
import type { PixelFlag } from '@/generated/messages'
import { cn } from '@/lib/utils'

// The size of every flag, as in PixelFlag.java.
const COLUMNS = 24
const ROWS = 18

export function FlagPicture({ flag, className }: { flag: PixelFlag; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    context.clearRect(0, 0, COLUMNS, ROWS)
    for (const [at, pixel] of [...flag.pixels].entries()) {
      if (pixel === '.') continue
      context.fillStyle = flag.colours[parseInt(pixel, 36)]
      context.fillRect(at % COLUMNS, Math.floor(at / COLUMNS), 1, 1)
    }
  }, [flag])
  return (
    <canvas
      ref={canvas}
      width={COLUMNS}
      height={ROWS}
      role="img"
      aria-label="Flagge"
      className={cn('shrink-0 [image-rendering:pixelated]', className)}
      style={{ aspectRatio: COLUMNS / ROWS }}
    />
  )
}
