import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import type { Act } from '@/rounds/roundTypes'

/** How often the phone reports the taps gathered since the last report. */
export const REPORT_EVERY_MS = 200
export const MOST_TAPS_PER_REPORT = 30

type TapButtonProps = {
  enabled: boolean
  act: Act
  /** Taps not yet sent or confirmed change; the phone shows them on top of the server's count. */
  onPending: (pending: number) => void
  /** The own count on the server and where the current leg ends: reached, the phone reports at once. */
  confirmed: number
  legEnd: number
}

/**
 * The big button of the tap race. Every press counts at once, also with two thumbs; the phone
 * sends the gathered taps every {@link REPORT_EVERY_MS} and at once when the shown count reaches
 * the end of the leg, split into reports of at most {@link MOST_TAPS_PER_REPORT}.
 */
export function TapButton({ enabled, act, onPending, confirmed, legEnd }: TapButtonProps) {
  const gathered = useRef(0)
  const sent = useRef(0)
  const actRef = useRef(act)
  const pendingRef = useRef(onPending)
  useEffect(() => {
    actRef.current = act
    pendingRef.current = onPending
  })

  // A new count from the server includes what was sent; only the gathered taps stay pending.
  useEffect(() => {
    sent.current = 0
    pendingRef.current(gathered.current)
  }, [confirmed])

  useEffect(() => {
    if (!enabled) {
      gathered.current = 0
      sent.current = 0
      pendingRef.current(0)
      return
    }
    const timer = setInterval(flush, REPORT_EVERY_MS)
    // Taps gathered when the button goes away or locks still go out; the server decides.
    return () => {
      clearInterval(timer)
      flush()
    }
  }, [enabled])

  function flush() {
    let taps = gathered.current
    gathered.current = 0
    while (taps > 0) {
      const part = Math.min(MOST_TAPS_PER_REPORT, taps)
      actRef.current('SUGGEST', { text: 'tap', choice: part })
      sent.current += part
      taps -= part
    }
  }

  function press(event: PointerEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (!enabled) {
      return
    }
    const room = legEnd - confirmed - sent.current - gathered.current
    if (room <= 0) {
      return
    }
    gathered.current += 1
    pendingRef.current(sent.current + gathered.current)
    if (room === 1) {
      flush()
    }
  }

  return (
    <button
      type="button"
      disabled={!enabled}
      onPointerDown={press}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') press(event)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'frame-danger aspect-[3/2] w-full self-center md:aspect-auto md:h-14 md:w-72 md:text-3xl bg-danger font-display text-5xl text-danger-foreground shadow-gloss-danger select-none [touch-action:none] [-webkit-touch-callout:none] active:translate-y-1 disabled:opacity-50',
      )}
    >
      TIPP!
    </button>
  )
}
