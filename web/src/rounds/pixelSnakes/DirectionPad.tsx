import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Direction } from '@/generated/messages'
import { OPPOSITE } from '@/rounds/pixelSnakes/stickSteering'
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

const BUTTONS: { direction: Direction; label: string; arrow: string }[] = [
  { direction: 'LEFT', label: 'Links', arrow: '◀' },
  { direction: 'UP', label: 'Hoch', arrow: '▲' },
  { direction: 'DOWN', label: 'Runter', arrow: '▼' },
  { direction: 'RIGHT', label: 'Rechts', arrow: '▶' },
]

type DirectionPadProps = {
  enabled: boolean
  act: Act
  /** Where the own snake heads now, or after the turns it has planned. */
  heading: Direction
}

/**
 * Four buttons in a row for a computer, where the arrow keys and W, A, S, D steer as well. A press
 * counts at once, not on release, and marks the direction. Touch screens have the stick instead.
 */
export function DirectionPad({ enabled, act, heading }: DirectionPadProps) {
  const [pressed, setPressed] = useState<{ direction: Direction; heading: Direction } | null>(null)
  if (!enabled && pressed) {
    // What was pressed before a crash says nothing about the new snake.
    setPressed(null)
  }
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
      className="flex gap-2 max-md:hidden pointer-coarse:hidden"
    >
      {BUTTONS.map(({ direction, label, arrow }) => (
        <Button
          key={direction}
          type="button"
          variant={marked === direction ? 'default' : 'secondary'}
          aria-label={label}
          aria-pressed={marked === direction}
          disabled={!enabled}
          className="size-12 touch-none text-3xl select-none"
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
