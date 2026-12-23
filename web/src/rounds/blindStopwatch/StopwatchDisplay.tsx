import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  MOST_MILLIS_OVER,
  VISIBLE_MILLIS,
  secondsText,
  targetText,
} from '@/rounds/blindStopwatch/blindStopwatchText'
import type { StopwatchStart } from '@/rounds/blindStopwatch/useStopwatchStart'

export type ClockFace =
  | { kind: 'paused' }
  | { kind: 'countdown'; seconds: number }
  | { kind: 'visible'; hundredths: number }
  | { kind: 'blind' }
  /** The time to stop is over; the clock still shows nothing. */
  | { kind: 'over' }

/** What the clock shows at `now`, on the clock of `performance.now()`, for a target in seconds. */
export function faceAt(start: StopwatchStart, target: number, now: number): ClockFace {
  if (start.paused) {
    return { kind: 'paused' }
  }
  const startedAt = start.startedAt()
  if (startedAt === null) {
    const due = start.due()
    return { kind: 'countdown', seconds: Math.max(1, Math.ceil(((due ?? now) - now) / 1000)) }
  }
  const elapsed = now - startedAt
  if (elapsed < VISIBLE_MILLIS) {
    return { kind: 'visible', hundredths: Math.max(0, Math.floor(elapsed / 10)) }
  }
  return elapsed > target * 1000 + MOST_MILLIS_OVER ? { kind: 'over' } : { kind: 'blind' }
}

/** Draws the face anew in every frame; it changes only where the text does. */
export function useClockFace(start: StopwatchStart, target: number): ClockFace {
  const [face, setFace] = useState<ClockFace>(() => faceAt(start, target, performance.now()))
  const latest = useRef({ start, target })
  useEffect(() => {
    latest.current = { start, target }
  })
  useEffect(() => {
    let frame = 0
    const draw = () => {
      const next = faceAt(latest.current.start, latest.current.target, performance.now())
      setFace((shown) => (sameFace(shown, next) ? shown : next))
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])
  return face
}

function sameFace(one: ClockFace, other: ClockFace) {
  return faceText(one) === faceText(other) && one.kind === other.kind
}

export function faceText(face: ClockFace) {
  switch (face.kind) {
    case 'paused':
      return 'Angehalten'
    case 'countdown':
      return String(face.seconds)
    case 'visible':
      return secondsText(face.hundredths)
    case 'blind':
    case 'over':
      return '??,??'
  }
}

/** The target and the clock: countdown 3, 2, 1, the running time for 3 seconds, then "??,??". */
export function StopwatchDisplay({
  target,
  face,
  large,
}: {
  target: number
  face: ClockFace
  large?: boolean
}) {
  return (
    <div
      className={cn(
        'panel flex flex-col items-center',
        large ? 'gap-[1cqmin] p-[2cqmin]' : 'gap-1 p-3',
      )}
    >
      <p
        className={cn('font-display text-gold uppercase', large ? 'text-round-answer' : 'text-xl')}
      >
        {targetText(target)}
      </p>
      <p
        aria-label="Uhr"
        data-face={face.kind}
        className={cn(
          'font-display tabular-nums',
          large ? 'text-[16cqmin] leading-none' : 'text-6xl',
          (face.kind === 'blind' || face.kind === 'over') && 'text-muted-foreground',
        )}
      >
        {faceText(face)}
      </p>
    </div>
  )
}
