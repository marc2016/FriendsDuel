import { useSignal } from '@/rounds/reactionRound/useSignal'
import type { SignalAt } from '@/rounds/roundTypes'

/** Further apart, the frame that started the clock was not drawn on time, as after a pause. */
const LATE_FRAME_MILLIS = 100

export type StopwatchStart = {
  /** When the clock started at 0,00, on the clock of `performance.now()`; null while it has not. */
  startedAt: () => number | null
  /** When the clock is due to start, on the same clock; null while the game is paused. */
  due: () => number | null
  paused: boolean
}

/**
 * Starts the clock of a heat at the moment the server set, on every device at once, like the
 * signal of the reaction round. A time is measured from the frame that showed 0,00. Where that
 * frame lies far from the start the server set, as after a pause, which moves the start, or
 * after reloading in the middle of a heat, the clock runs from the start the server set instead.
 */
export function useStopwatchStart(signalAt: SignalAt, heat: string): StopwatchStart {
  const signal = useSignal(signalAt, heat)
  const startedAt = () => {
    const due = signal.due()
    if (due === null || signal.shownAt === null) {
      return null
    }
    return Math.abs(signal.shownAt - due) <= LATE_FRAME_MILLIS ? signal.shownAt : due
  }
  return { startedAt, due: signal.due, paused: signalAt === null }
}
