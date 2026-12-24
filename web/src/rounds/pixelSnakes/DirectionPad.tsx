import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Direction } from '@/generated/messages'
import type { Act } from '@/rounds/roundTypes'

const KEYS: Record<string, Direction> = {
  ArrowUp: 'UP',
  ArrowDown: 'DOWN',
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  w: 'UP',
  s: 'DOWN',
  a: 'LEFT',
  d: 'RIGHT',
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
}

const BUTTONS: { direction: Direction; label: string; arrow: string; place: string }[] = [
  { direction: 'UP', label: 'Hoch', arrow: '▲', place: 'col-start-2 row-start-1 md:order-2' },
  { direction: 'LEFT', label: 'Links', arrow: '◀', place: 'col-start-1 row-start-2 md:order-1' },
  { direction: 'RIGHT', label: 'Rechts', arrow: '▶', place: 'col-start-3 row-start-2 md:order-4' },
  { direction: 'DOWN', label: 'Runter', arrow: '▼', place: 'col-start-2 row-start-3 md:order-3' },
]

type DirectionPadProps = {
  enabled: boolean
  act: Act
  /** Where the own snake heads now, or after the turns it has planned. */
  heading: Direction
}

/**
 * Four big buttons in a cross, on a large screen in a row in the bar at the bottom. A press counts on touch, not on release, and marks the direction
 * at once; on a computer the arrow keys and W, A, S, D steer as well.
 */
export function DirectionPad({ enabled, act, heading }: DirectionPadProps) {
  const [pressed, setPressed] = useState<{ direction: Direction; heading: Direction } | null>(null)
  const steer = useRef<(direction: Direction) => void>(() => {})
  // The server's heading takes over as soon as it shows the turn.
  const marked = enabled && pressed?.heading === heading ? pressed.direction : heading
  useEffect(() => {
    steer.current = (direction) => {
      // A snake cannot turn back into itself; the server would ignore it anyway.
      if (!enabled || direction === OPPOSITE[marked]) {
        return
      }
      setPressed({ direction, heading })
      act('SUGGEST', { text: direction.toLowerCase() })
    }
  })

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const direction = KEYS[event.key] ?? KEYS[event.key.toLowerCase()]
      if (direction && !event.repeat) {
        event.preventDefault()
        steer.current(direction)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      role="group"
      aria-label="Steuerkreuz"
      className="mx-auto grid aspect-square w-full max-w-52 grid-cols-3 grid-rows-3 gap-2 md:flex md:aspect-auto md:w-auto md:max-w-none"
    >
      {BUTTONS.map(({ direction, label, arrow, place }) => (
        <Button
          key={direction}
          type="button"
          variant={marked === direction ? 'default' : 'secondary'}
          aria-label={label}
          aria-pressed={marked === direction}
          disabled={!enabled}
          className={`${place} h-full w-full touch-none text-3xl select-none md:size-12`}
          onPointerDown={(event) => {
            event.preventDefault()
            steer.current(direction)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              steer.current(direction)
            }
          }}
        >
          {arrow}
        </Button>
      ))}
    </div>
  )
}
