import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import type { SignalAt } from '@/rounds/roundTypes'

/** The timer wakes this long before the signal; the last stretch runs frame by frame. */
const WAKE_BEFORE_MILLIS = 50
/** A frame whose start lies this close before the signal shows it already; half a frame at 60 Hz. */
const HALF_A_FRAME_MILLIS = 8

export type Signal = {
  /** When the signal is due, on the clock of `performance.now()`; null without a signal. */
  due: () => number | null
  /** The start of the frame that showed the signal, on the same clock; null until then. */
  shownAt: number | null
}

/**
 * Shows a signal at the moment the server set, on every device at once: a timer until shortly
 * before, then frame by frame. The frame that switches to the signal is drawn with it, and its time
 * is where a reaction is measured from. `key` names the signal: a new key starts over, while a
 * small change of `signalAt`, as after a new clock sync, does not take back a shown signal.
 */
export function useSignal(signalAt: SignalAt, key: string): Signal {
  const [shown, setShown] = useState<{ key: string; at: number } | null>(null)
  const shownAt = shown?.key === key && signalAt !== null ? shown.at : null
  const alreadyShown = shownAt !== null

  useEffect(() => {
    if (signalAt === null || alreadyShown) {
      return
    }
    const dueAt = performance.now() + (signalAt - Date.now())
    let frame: number | undefined
    const showInFrame = (frameStart: number) => {
      const now = performance.now()
      // The start of the frame lies on the clock of performance.now(), a little before now; a
      // browser that stamps frames otherwise is measured from now.
      const at = frameStart <= now && now - frameStart < 100 ? frameStart : now
      if (at < dueAt - HALF_A_FRAME_MILLIS) {
        frame = requestAnimationFrame(showInFrame)
        return
      }
      flushSync(() => setShown({ key, at }))
    }
    const timer = setTimeout(
      () => {
        frame = requestAnimationFrame(showInFrame)
      },
      Math.max(0, dueAt - performance.now() - WAKE_BEFORE_MILLIS),
    )
    return () => {
      clearTimeout(timer)
      if (frame !== undefined) {
        cancelAnimationFrame(frame)
      }
    }
  }, [signalAt, key, alreadyShown])

  const due = () => (signalAt === null ? null : performance.now() + (signalAt - Date.now()))
  return { due, shownAt }
}
