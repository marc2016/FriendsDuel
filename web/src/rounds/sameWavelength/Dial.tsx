import { useEffect, useRef, type PointerEvent } from 'react'
import { WAVELENGTH_PALETTE } from '@/looks/wavelengthPalette'
import { useLook } from '@/looks/lookContext'
import { cn } from '@/lib/utils'
import {
  DIAL_HEIGHT,
  DIAL_WIDTH,
  drawDial,
  drawSoftDial,
  positionAt,
  SOFT_FINENESS,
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
  /** The name under which the 3D show finds the dial, to draw its own one exactly there. */
  spot?: string
  className?: string
}

function show(
  canvas: HTMLCanvasElement | null,
  { soft, ...picture }: DialPicture & { soft: boolean },
  open: number,
) {
  const context = canvas?.getContext('2d')
  if (!context) return
  if (soft) drawSoftDial(context, { ...picture, open })
  else drawDial(context, { ...picture, open })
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
  spot,
  className,
}: DialProps) {
  const look = useLook()
  const soft = look === 'animated'
  const canvas = useRef<HTMLCanvasElement>(null)
  const picture = useRef({ needle, dots, target, soft })
  const open = useRef(1)

  useEffect(() => {
    picture.current = { needle, dots, target, soft }
    show(canvas.current, picture.current, open.current)
  })

  useEffect(() => {
    if (opening === undefined || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const from = performance.now()
    let frame = 0
    const step = (now: number) => {
      open.current = Math.min(1, Math.max(0, (now - from) / OPENING_MILLIS))
      show(canvas.current, picture.current, open.current)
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
      width={DIAL_WIDTH * (soft ? SOFT_FINENESS : 1)}
      height={DIAL_HEIGHT * (soft ? SOFT_FINENESS : 1)}
      role="img"
      aria-label={describe({ left, right, needle, target })}
      data-testid="wavelength-dial"
      data-stage-spot={spot}
      className={cn(
        'block w-full select-none pixel-picture',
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
        className="max-w-1/2 in-data-[look=animated]:rounded-xl bg-(--ink) px-1 text-left wrap-anywhere hyphens-auto md:px-2"
        style={{ color: WAVELENGTH_PALETTE.left }}
      >
        {left}
      </span>
      <span
        className="max-w-1/2 in-data-[look=animated]:rounded-xl bg-(--ink) px-1 text-right wrap-anywhere hyphens-auto md:px-2"
        style={{ color: WAVELENGTH_PALETTE.right }}
      >
        {right}
      </span>
    </p>
  )
}
