import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Act } from '@/rounds/roundTypes'

type DropButtonProps = {
  number: number
  enabled: boolean
  durationAt: (at: number) => number | null
  act: Act
}

/**
 * "Fallen lassen": reacts on the first touch, measures the duration since the brick began to swing
 * on the clock the brick is drawn with, and sends at most one drop per brick.
 */
export function DropButton({ number, enabled, durationAt, act }: DropButtonProps) {
  const [sent, setSent] = useState<number | null>(null)

  function press(event: PointerEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>) {
    event.preventDefault()
    const now = performance.now()
    // The event's time lies on the clock of performance.now(), a little before now; a browser that
    // stamps events otherwise is measured from now.
    const at = event.timeStamp <= now && now - event.timeStamp < 100 ? event.timeStamp : now
    const duration = durationAt(at)
    if (!enabled || sent === number || duration === null || duration < 0) {
      return
    }
    setSent(number)
    act('BUZZ', { choice: number, durationMillis: duration })
  }

  return (
    <button
      type="button"
      disabled={!enabled || sent === number}
      onPointerDown={press}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') press(event)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className="frame-danger h-24 w-full md:h-14 md:w-72 md:text-2xl bg-danger font-display text-4xl text-danger-foreground shadow-gloss-danger select-none [touch-action:none] [-webkit-touch-callout:none] active:translate-y-1 disabled:opacity-50"
    >
      Fallen lassen
    </button>
  )
}
