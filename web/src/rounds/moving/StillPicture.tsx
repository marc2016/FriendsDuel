import { useEffect, useRef } from 'react'
import type { Art } from '@/looks/alienAlarm/alienArt'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

/** One alien, power or crystal as a still picture. */
export function StillPicture({
  art,
  colour,
  className,
}: {
  art: Art
  colour: string
  className?: string
}) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    drawPicture(canvas.current, art, look === 'animated', (context) => {
      art.draw(
        (x, y, width, height, fill) => {
          context.fillStyle = fill
          context.fillRect(x + art.width / 2, y + art.height, width, height)
        },
        colour,
        0,
      )
    })
  }, [look, art, colour])
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      width={art.width}
      height={art.height}
      className={cn('object-contain pixel-picture', className)}
    />
  )
}
