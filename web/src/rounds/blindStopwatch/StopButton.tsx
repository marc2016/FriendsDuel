import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { MOST_MILLIS_OVER } from '@/rounds/blindStopwatch/blindStopwatchText'
import type { ClockFace } from '@/rounds/blindStopwatch/StopwatchDisplay'
import type { StopwatchStart } from '@/rounds/blindStopwatch/useStopwatchStart'
import type { Act } from '@/rounds/roundTypes'

const LATEST_REPORTED_MILLIS = 60_000

type StopButtonProps = {
  /** Names the heat; a new one starts the button over. */
  heat: string
  target: number
  start: StopwatchStart
  face: ClockFace
  /** Whether the server has taken a stop of this player in this heat. */
  stopped: boolean
  mayStop: boolean
  act: Act
}

type Local = {
  heat: string
  /** The stop measured on this device, until the view confirms it. */
  millis: number | null
  /** A stop was measured but not confirmed when the game was paused; it goes out again after. */
  resend: boolean
}

const fresh = (heat: string): Local => ({ heat, millis: null, resend: false })

/**
 * The big STOPP button of a heat. It measures on this device, from the frame that started the
 * clock to the moment of the touch or key, so the connection does not count. It reacts on
 * touching, not on letting go, does nothing during the countdown and goes away once the time to
 * stop is over.
 */
export function StopButton({ heat, target, start, face, stopped, mayStop, act }: StopButtonProps) {
  const [stored, setLocal] = useState<Local>(() => fresh(heat))
  const local = stored.heat === heat ? stored : fresh(heat)
  const hasStopped = stopped || local.millis !== null

  if (start.paused && local.millis !== null && !stopped && !local.resend) {
    setLocal({ ...local, resend: true })
  }

  const resent = useRef<string>(undefined)
  useEffect(() => {
    if (!start.paused && local.resend && local.millis !== null && !stopped && mayStop) {
      if (resent.current !== local.heat) {
        resent.current = local.heat
        act('BUZZ', { durationMillis: local.millis })
      }
    }
  }, [start.paused, local, stopped, mayStop, act])

  const press = useCallback(
    (at: number) => {
      const startedAt = start.startedAt()
      if (!mayStop || start.paused || hasStopped || startedAt === null) {
        return
      }
      const millis = Math.min(LATEST_REPORTED_MILLIS, Math.max(0, Math.round(at - startedAt)))
      if (millis > target * 1000 + MOST_MILLIS_OVER) {
        return
      }
      setLocal({ ...local, millis })
      act('BUZZ', { durationMillis: millis })
    },
    [mayStop, start, hasStopped, target, local, act],
  )

  const latestPress = useRef(press)
  useEffect(() => {
    latestPress.current = press
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
        event.preventDefault()
        latestPress.current(event.timeStamp)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!hasStopped && face.kind === 'over') {
    return (
      <p className="panel-quiet p-6 text-center font-display text-2xl md:px-4 md:py-2">
        Zeit vorbei
      </p>
    )
  }

  let label: string
  if (hasStopped) {
    label = 'Gestoppt – warte auf die anderen'
  } else if (face.kind === 'paused') {
    label = 'Angehalten'
  } else if (face.kind === 'countdown') {
    label = 'Gleich geht’s los …'
  } else {
    label = 'STOPP'
  }
  const ready = !hasStopped && (face.kind === 'visible' || face.kind === 'blind')

  return (
    <button
      type="button"
      aria-label={`Stoppknopf: ${label}`}
      aria-disabled={!ready}
      onPointerDown={(event) => {
        event.preventDefault()
        press(event.timeStamp)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex min-h-[36dvh] w-full md:min-h-14 md:w-80 md:px-4 md:py-1 touch-none items-center justify-center border-4 border-(--outline) p-6 text-center font-display leading-tight select-none',
        '[-webkit-touch-callout:none] [-webkit-user-select:none]',
        ready
          ? 'bg-team-red text-[3.5rem] text-foreground shadow-gloss md:text-3xl'
          : 'panel-quiet text-2xl md:text-lg',
      )}
    >
      <span aria-live="polite">{label}</span>
    </button>
  )
}
