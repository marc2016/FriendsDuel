import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { GermanyMap } from '@/rounds/mapPin/GermanyMap'
import {
  COLUMNS,
  placeOnMap,
  positionOnMap,
  ROWS,
  type MapPosition,
} from '@/rounds/mapPin/germanyMap'
import { Pin } from '@/rounds/mapPin/Marker'

/** A finger that moves less than this many pixels taps, it does not drag. */
const TAP = 6
const LARGE_STEP = 10
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

type PinBoardProps = {
  showStates: boolean
  pin: MapPosition | null
  /** The pin moves; `settled` once the finger or the key is let go. Without it the pin stays. */
  onMove?: (pin: MapPosition, settled: boolean) => void
}

/**
 * The map the own pin goes into. A tap puts it there. A finger that drags moves it along without
 * having to touch it, so that the finger does not cover the place; a mouse takes it right along.
 */
export function PinBoard({ showStates, pin, onMove }: PinBoardProps) {
  const drag = useRef<{ x: number; y: number; from: MapPosition | null; moved: boolean }>(null)

  const target = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const width = Math.max(1, box.width)
    const height = Math.max(1, box.height)
    const from = drag.current?.moved ? drag.current.from : null
    if (from && drag.current) {
      const start = placeOnMap(from)
      return positionOnMap(
        start.x + (event.clientX - drag.current.x) / width,
        start.y + (event.clientY - drag.current.y) / height,
      )
    }
    return positionOnMap((event.clientX - box.left) / width, (event.clientY - box.top) / height)
  }

  const press = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      from: event.pointerType === 'touch' ? pin : null,
      moved: false,
    }
    if (!drag.current.from) onMove?.(target(event), false)
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return
    const { x, y } = drag.current
    if (!drag.current.moved && Math.hypot(event.clientX - x, event.clientY - y) < TAP) return
    drag.current.moved = true
    onMove?.(target(event), false)
  }

  const release = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return
    onMove?.(target(event), true)
    drag.current = null
  }

  const step = (event: KeyboardEvent<HTMLElement>) => {
    const direction = KEYS[event.key]
    if (!direction) return
    event.preventDefault()
    const { x, y } = pin ? placeOnMap(pin) : { x: 0.5, y: 0.5 }
    const cells = event.shiftKey ? LARGE_STEP : 1
    onMove?.(
      positionOnMap(x + (direction[0] * cells) / COLUMNS, y + (direction[1] * cells) / ROWS),
      false,
    )
  }

  return (
    <div
      role={onMove ? 'application' : 'img'}
      aria-label={
        onMove
          ? 'Deutschlandkarte. Tippe auf die Karte oder bewege deine Nadel mit den Pfeiltasten.'
          : pin
            ? 'Deutschlandkarte mit deiner Nadel'
            : 'Deutschlandkarte'
      }
      data-testid="pin-board"
      {...(onMove && {
        tabIndex: 0,
        className: 'cursor-crosshair touch-none select-none',
        onPointerDown: press,
        onPointerMove: move,
        onPointerUp: release,
        onPointerCancel: release,
        onKeyDown: step,
        onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
          if (event.key in KEYS && pin) onMove(pin, true)
        },
      })}
    >
      <GermanyMap showStates={showStates}>{pin && <Pin at={pin} />}</GermanyMap>
    </div>
  )
}
