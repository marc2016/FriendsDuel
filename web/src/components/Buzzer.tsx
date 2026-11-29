import type { Team } from '@/generated/messages'
import { cn } from '@/lib/utils'

const BUZZER_COLOURS: Record<Team, string> = {
  RED: 'bg-team-red shadow-[0_0_32px_var(--team-red)]',
  BLUE: 'bg-team-blue shadow-[0_0_32px_var(--team-blue)]',
}

export function Buzzer({ team, onBuzz }: { team: Team; onBuzz: () => void }) {
  return (
    <button
      type="button"
      onClick={onBuzz}
      className={cn(
        'size-40 rounded-full font-display text-3xl tracking-wide text-ink uppercase outline-none focus-visible:ring-4 focus-visible:ring-ring',
        BUZZER_COLOURS[team],
      )}
    >
      Buzzer
    </button>
  )
}
