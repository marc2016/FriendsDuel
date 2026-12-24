import { useEffect, useRef } from 'react'
import type { AlienKind } from '@/generated/messages'
import { ALIEN_ART } from '@/looks/alienAlarm/alienArt'
import { cn } from '@/lib/utils'

const SIZE = { width: 42, height: 34 }

/** One alien as a still picture, for the buttons and the example. */
export function AlienPicture({
  kind,
  colour,
  className,
}: {
  kind: AlienKind
  colour: string
  className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) {
      return
    }
    context.clearRect(0, 0, SIZE.width, SIZE.height)
    ALIEN_ART[kind].draw(
      (x, y, width, height, fill) => {
        context.fillStyle = fill
        context.fillRect(x + SIZE.width / 2, y + SIZE.height, width, height)
      },
      colour,
      0,
    )
  }, [kind, colour])
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      {...SIZE}
      className={cn('[image-rendering:pixelated]', className)}
    />
  )
}
