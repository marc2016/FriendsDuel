import type { Team } from '@/generated/messages'
import { cn } from '@/lib/utils'

const BUZZER_COLOURS: Record<Team, string> = {
  RED: 'bg-team-red',
  BLUE: 'bg-team-blue',
}

export function Buzzer({ team, onBuzz }: { team: Team; onBuzz: () => void }) {
  return (
    <button
      type="button"
      onClick={onBuzz}
      className={cn(
        'size-40 rounded-full text-2xl font-extrabold text-white shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-ring motion-safe:transition-transform motion-safe:active:scale-90',
        BUZZER_COLOURS[team],
      )}
    >
      Buzzer
    </button>
  )
}
