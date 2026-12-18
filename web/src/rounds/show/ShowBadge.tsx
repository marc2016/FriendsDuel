import type { Team } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

export type Badge = { text: string; team?: Team; muted?: boolean }

const GOLD_LOOK = 'border-gold bg-gold text-primary-foreground shadow-glow'

const MUTED_LOOK = 'border-border bg-secondary text-secondary-foreground'

// The pill a show puts on the screen for what is going on: gold, in team colour or muted.
export function ShowBadge({ badge, className }: { badge: Badge; className?: string }) {
  return (
    <p
      data-team={badge.team}
      className={cn(
        'sticker rounded-full border-[0.3cqmin] px-[2.4cqmin] py-[0.5cqmin] font-display text-round-badge leading-tight tracking-[0.12em] whitespace-nowrap uppercase',
        badge.team ? TEAM_COLOURS[badge.team].glass : badge.muted ? MUTED_LOOK : GOLD_LOOK,
        className,
      )}
    >
      {badge.text}
    </p>
  )
}
