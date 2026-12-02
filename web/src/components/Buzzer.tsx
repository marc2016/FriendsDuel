import { useLayoutEffect, useRef } from 'react'
import type { Team } from '@/generated/messages'
import { rememberCentreOfBuzzer } from '@/lib/buzzerCentre'
import { cn } from '@/lib/utils'

const RING_COLOURS: Record<Team, string> = {
  RED: '[--buzzer-ring:var(--team-red)]',
  BLUE: '[--buzzer-ring:var(--team-blue)]',
}

export function Buzzer({ team, onBuzz }: { team: Team; onBuzz: () => void }) {
  const buzzer = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    rememberCentreOfBuzzer(buzzer.current!)
  }, [])

  return (
    <button
      ref={buzzer}
      type="button"
      onClick={(click) => {
        rememberCentreOfBuzzer(click.currentTarget)
        onBuzz()
      }}
      className={cn(
        'size-40 rounded-full bg-team-red font-display text-3xl tracking-wide text-ink uppercase shadow-[var(--shadow-buzzer-cap),0_0_0_6px_var(--ink),0_0_0_10px_var(--buzzer-ring),0_0_32px_var(--buzzer-ring)] outline-none focus-visible:ring-4 focus-visible:ring-ring active:translate-y-1',
        RING_COLOURS[team],
      )}
    >
      Buzzer
    </button>
  )
}
