import { useEffect, useRef, type PointerEvent } from 'react'
import { WAVELENGTH_PALETTE } from '@/looks/wavelengthPalette'
import { cn } from '@/lib/utils'
import {
  DIAL_HEIGHT,
  DIAL_WIDTH,
  drawDial,
  positionAt,
  type DialPicture,
} from '@/rounds/sameWavelength/dialArt'

export const DIAL_RATIO = DIAL_WIDTH / DIAL_HEIGHT
const OPENING_MILLIS = 700

type DialProps = Omit<DialPicture, 'open'> & {
  left: string
  right: string
  /** A new number opens the flap over the target once more. */
  opening?: number
  onPoint?: (position: number) => void
  className?: string
}

/** The scale between its two ends; with `onPoint` the pointer can be dragged right on it. */
export function Dial({
  left,
  right,
  needle,
  dots,
  target,
  opening,
  onPoint,
  className,
}: DialProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const picture = useRef<DialPicture>({ needle, dots, target })
  const open = useRef(1)

  const draw = () => {
    const context = canvas.current?.getContext('2d')
    if (context) drawDial(context, { ...picture.current, open: open.current })
  }

  useEffect(() => {
    picture.current = { needle, dots, target }
    draw()
  })

  useEffect(() => {
    if (opening === undefined || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const from = performance.now()
    let frame = 0
    const step = (now: number) => {
      open.current = Math.min(1, Math.max(0, (now - from) / OPENING_MILLIS))
      draw()
      if (open.current < 1) frame = requestAnimationFrame(step)
    }
    step(from)
    return () => {
      cancelAnimationFrame(frame)
      open.current = 1
    }
  }, [opening])

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    onPoint?.(
      positionAt(
        (event.clientX - box.left) / Math.max(1, box.width),
        (event.clientY - box.top) / Math.max(1, box.height),
      ),
    )
  }

  return (
    <canvas
      ref={canvas}
      width={DIAL_WIDTH}
      height={DIAL_HEIGHT}
      role="img"
      aria-label={describe({ left, right, needle, target })}
      data-testid="wavelength-dial"
      className={cn(
        'block w-full select-none [image-rendering:pixelated]',
        onPoint && 'cursor-pointer touch-none',
        className,
      )}
      style={{ aspectRatio: DIAL_RATIO }}
      {...(onPoint && {
        onPointerDown: (event: PointerEvent<HTMLCanvasElement>) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          point(event)
        },
        onPointerMove: (event: PointerEvent<HTMLCanvasElement>) => {
          if (event.buttons > 0) point(event)
        },
      })}
    />
  )
}

function describe({
  left,
  right,
  needle,
  target,
}: Pick<DialProps, 'left' | 'right' | 'needle' | 'target'>) {
  return [
    `Skala von „${left}“ bis „${right}“`,
    needle === null ? null : `Zeiger bei ${needle} von 100`,
    target === null ? null : `Ziel bei ${target} von 100`,
  ]
    .filter(Boolean)
    .join(', ')
}

/** The two words below the ends of the dial. */
export function DialEnds({
  left,
  right,
  className,
}: {
  left: string
  right: string
  className?: string
}) {
  return (
    <p className={cn('flex justify-between gap-2 font-display leading-tight', className)}>
      <span
        className="max-w-1/2 bg-(--ink) px-1 text-left wrap-anywhere hyphens-auto md:px-2"
        style={{ color: WAVELENGTH_PALETTE.left }}
      >
        {left}
      </span>
      <span
        className="max-w-1/2 bg-(--ink) px-1 text-right wrap-anywhere hyphens-auto md:px-2"
        style={{ color: WAVELENGTH_PALETTE.right }}
      >
        {right}
      </span>
    </p>
  )
}
