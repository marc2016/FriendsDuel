import type { Team } from '@/generated/messages'
import { cn } from '@/lib/utils'

export type Badge = { text: string; team?: Team; muted?: boolean }

const TEAM_LOOKS: Record<Team, string> = {
  RED: 'bg-[linear-gradient(#ff7a86,var(--team-red)_45%,#b8203a)] text-white shadow-[0_0_2.4cqmin_rgb(255_59_59/0.55),0_0.5cqmin_0_var(--ink)]',
  BLUE: 'bg-[linear-gradient(#8fd8ff,var(--team-blue)_45%,#1a6fb8)] text-ink shadow-[0_0_2.4cqmin_rgb(39_196_255/0.55),0_0.5cqmin_0_var(--ink)]',
}

const GOLD_LOOK =
  'bg-gold text-ink shadow-[0_0_2.4cqmin_rgb(255_200_61/0.5),0_0.5cqmin_0_var(--ink)]'

const MUTED_LOOK =
  'bg-[linear-gradient(#5d6488,#3a4066)] text-white/80 shadow-[0_0.5cqmin_0_var(--ink)]'

// The pill a show puts on the screen for what is going on: gold, in team colour or muted.
export function ShowBadge({ badge, className }: { badge: Badge; className?: string }) {
  return (
    <p
      data-team={badge.team}
      className={cn(
        'rounded-full border-[0.4cqmin] border-ink px-[2.4cqmin] py-[0.5cqmin] font-display text-[3.4cqmin] leading-tight tracking-wide whitespace-nowrap uppercase',
        badge.team ? TEAM_LOOKS[badge.team] : badge.muted ? MUTED_LOOK : GOLD_LOOK,
        className,
      )}
    >
      {badge.text}
    </p>
  )
}
