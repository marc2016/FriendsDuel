import { useLayoutEffect, useRef } from 'react'
import type { Team } from '@/generated/messages'
import { rememberCentreOfBuzzer } from '@/lib/buzzerCentre'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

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
        'buzzer size-40 rounded-full bg-team-red font-display text-3xl tracking-wide text-ink uppercase shadow-[var(--shadow-buzzer-cap),0_0_0_6px_var(--outline),0_0_0_10px_var(--team),0_10px_0_6px_var(--outline),0_0_32px_var(--team)] outline-none focus-visible:ring-4 focus-visible:ring-ring active:translate-y-1',
        TEAM_COLOURS[team].team,
      )}
    >
      Buzzer
    </button>
  )
}
