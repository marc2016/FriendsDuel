import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { ownPressText } from '@/rounds/reactionRound/reactionTimes'
import { useSignal } from '@/rounds/reactionRound/useSignal'
import type { Act, SignalAt } from '@/rounds/roundTypes'

const EARLIEST_REPORTED_MILLIS = -10_000
const LATEST_REPORTED_MILLIS = 60_000

type ReactionButtonProps = {
  /** Names the heat; a new one starts the button over. */
  heat: string
  signalAt: SignalAt
  /** The press the server has taken for this player in this heat. */
  ownPress: number | null
  mayPress: boolean
  act: Act
}

type Local = {
  heat: string
  /** The press measured on this device, until the view confirms it. */
  millis: number | null
  /** The signal came, then the game was paused before a press. */
  missed: boolean
  /** A press was measured but not confirmed when the game was paused; it goes out again after. */
  resend: boolean
  signalSeen: boolean
}

const fresh = (heat: string): Local => ({
  heat,
  millis: null,
  missed: false,
  resend: false,
  signalSeen: false,
})

/**
 * The big button of a heat. It shows the signal itself and measures the reaction on this device,
 * from the frame that showed the signal to the moment of the touch or key, so the connection does
 * not count. It reacts on touching, not on letting go.
 */
export function ReactionButton({ heat, signalAt, ownPress, mayPress, act }: ReactionButtonProps) {
  const signal = useSignal(signalAt, heat)
  const [stored, setLocal] = useState<Local>(() => fresh(heat))
  const local = stored.heat === heat ? stored : fresh(heat)
  const paused = signalAt === null
  const signalShown = signal.shownAt !== null
  const pressed = ownPress ?? local.millis

  // Remember what happened before a pause, so that it is fair after it.
  let next = local
  if (signalShown && !next.signalSeen) {
    next = { ...next, signalSeen: true }
  }
  if (paused && next.signalSeen && pressed === null && !next.missed) {
    next = { ...next, missed: true }
  }
  if (paused && next.millis !== null && ownPress === null && !next.resend) {
    next = { ...next, resend: true }
  }
  if (next !== stored) {
    setLocal(next)
  }

  const resent = useRef<string>(undefined)
  useEffect(() => {
    if (!paused && local.resend && local.millis !== null && ownPress === null && mayPress) {
      if (resent.current !== local.heat) {
        resent.current = local.heat
        act('BUZZ', { durationMillis: local.millis })
      }
    }
  }, [paused, local, ownPress, mayPress, act])

  const canPress = mayPress && !paused && pressed === null && !local.missed
  const press = useCallback(
    (at: number) => {
      if (!canPress) {
        return
      }
      const since = signal.shownAt ?? signal.due() ?? at + 1
      const measured = Math.round(at - since)
      const millis = Math.min(
        LATEST_REPORTED_MILLIS,
        Math.max(
          EARLIEST_REPORTED_MILLIS,
          signal.shownAt === null ? Math.min(-1, measured) : measured,
        ),
      )
      setLocal({ ...local, millis })
      act('BUZZ', { durationMillis: millis })
    },
    [canPress, signal, local, act],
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

  const tooEarly = pressed !== null && pressed < 100
  let label: string
  if (pressed !== null) {
    label = ownPressText(pressed)
  } else if (local.missed) {
    label = 'Angehalten – in diesem Durchgang keine Zeit'
  } else if (paused) {
    label = 'Angehalten'
  } else if (signalShown) {
    label = 'JETZT!'
  } else {
    label = 'Warten …'
  }
  // Godot shows the signal by its own clock and has to be told only what this device measured.
  useStage3dDetail({ press: pressed !== null || local.missed ? label : '', tooEarly })

  return (
    <button
      type="button"
      data-stage-spot="signal"
      aria-label={`Reaktionsknopf: ${label}`}
      data-signal={signalShown && pressed === null ? 'on' : 'off'}
      onPointerDown={(event) => {
        event.preventDefault()
        press(event.timeStamp)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex min-h-[60dvh] w-full md:min-h-[calc(var(--field-room,60dvh)-3rem)] touch-none items-center justify-center rounded-2xl border-4 border-(--outline) p-6 text-center font-display text-[2.75rem] leading-tight select-none',
        '[-webkit-touch-callout:none] [-webkit-user-select:none]',
        pressed === null && 'uppercase',
        signalShown && pressed === null && !local.missed ? 'bg-gold text-ink' : 'panel-quiet',
        tooEarly && 'bg-destructive text-foreground',
      )}
    >
      <span aria-live="polite">{label}</span>
    </button>
  )
}
