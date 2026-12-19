import { useEffect, useRef, useState } from 'react'
import type { StackingTowerRulesView, StackingTowerSwing } from '@/generated/messages'
import type { SignalAt } from '@/rounds/roundTypes'
import { swingAt } from '@/rounds/stackingTower/swing'

export type SwingState = {
  /** Where the brick's left edge is drawn now; null without a swinging brick. */
  x: number | null
  /** The brick swings, and its player may drop it. */
  swinging: boolean
  /** The duration since the brick began to swing at a moment on the clock of `performance.now()`. */
  durationAt: (at: number) => number | null
}

type Frame = { number: number; x: number; swinging: boolean }

/**
 * Draws a swinging brick from the round's anchor (`signalAt`, in this device's time) and the
 * brick's start after it. The start is turned once into the device's monotonic clock; every frame
 * and every drop are measured from that same moment, so the place that counts is the place drawn.
 * While the game is paused (`signalAt` null) the brick stands where it was.
 */
export function useSwing(
  signalAt: SignalAt,
  swing: StackingTowerSwing | null,
  buildEndMillis: number,
  rules: StackingTowerRulesView,
): SwingState {
  const [frame, setFrame] = useState<Frame | null>(null)
  const localStart = useRef<number | null>(null)
  const number = swing?.number
  const width = swing?.width
  const height = swing?.height
  const startMillis = swing?.startMillis
  const running = signalAt !== null && swing !== null

  useEffect(() => {
    if (
      signalAt === null ||
      number === undefined ||
      width === undefined ||
      height === undefined ||
      startMillis === undefined
    ) {
      localStart.current = null
      return
    }
    const now = performance.now()
    const start = now - (Date.now() - (signalAt + startMillis))
    const end = now - (Date.now() - (signalAt + buildEndMillis))
    localStart.current = start
    let request = 0
    const draw = () => {
      const at = performance.now()
      const elapsed = at - start
      const over = elapsed > rules.thinkingMillis || at >= end
      const x = swingAt(
        Math.min(Math.max(0, elapsed), rules.thinkingMillis),
        width,
        height,
        number,
        rules,
      )
      setFrame({ number, x, swinging: elapsed >= 0 && !over })
      if (!over) {
        request = requestAnimationFrame(draw)
      }
    }
    request = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(request)
  }, [signalAt, number, width, height, startMillis, buildEndMillis, rules])

  const current = swing !== null && frame?.number === swing.number ? frame : null
  const x =
    swing === null
      ? null
      : (current?.x ?? swingAt(0, swing.width, swing.height, swing.number, rules))
  return {
    x,
    swinging: running && (current?.swinging ?? false),
    durationAt: (at) => (localStart.current === null ? null : Math.round(at - localStart.current)),
  }
}
