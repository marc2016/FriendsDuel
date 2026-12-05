import type { SurveyBoardView, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'

type Badge = { text: string; team?: Team }

function teamPlays(team: Team | null): Badge | null {
  return team && { text: `Team ${TEAM_NAMES[team]} spielt`, team }
}

function badgeOf({ phase, controlTeam, stealingTeam }: SurveyBoardView): Badge | null {
  switch (phase) {
    case 'INTRO':
      return { text: 'Gleich geht’s los' }
    case 'BUZZING':
      return { text: 'Buzzer frei!' }
    case 'FACEOFF_ANSWER':
      return { text: 'Duell' }
    case 'VERDICT':
      return teamPlays(controlTeam) ?? { text: 'Duell' }
    case 'TEAM_TURN':
      return teamPlays(controlTeam)
    case 'STEALING':
      return stealingTeam && { text: `Team ${TEAM_NAMES[stealingTeam]} klaut!`, team: stealingTeam }
    case 'REVEAL':
      return { text: 'Auflösung' }
    case 'DONE':
      return null
  }
}

const TEAM_LOOKS: Record<Team, string> = {
  RED: 'bg-[linear-gradient(#ff7a86,var(--team-red)_45%,#b8203a)] text-white shadow-[0_0_2.4cqmin_rgb(255_59_59/0.55),0_0.5cqmin_0_var(--ink)]',
  BLUE: 'bg-[linear-gradient(#8fd8ff,var(--team-blue)_45%,#1a6fb8)] text-ink shadow-[0_0_2.4cqmin_rgb(39_196_255/0.55),0_0.5cqmin_0_var(--ink)]',
}

export function PhaseBadge({ view }: { view: SurveyBoardView }) {
  const badge = badgeOf(view)
  if (!badge) {
    return null
  }
  return (
    <p
      data-team={badge.team}
      className={cn(
        'rounded-full border-[0.4cqmin] border-ink px-[2.4cqmin] py-[0.5cqmin] font-display text-[3.4cqmin] leading-tight tracking-wide whitespace-nowrap uppercase',
        badge.team
          ? TEAM_LOOKS[badge.team]
          : 'bg-gold text-ink shadow-[0_0_2.4cqmin_rgb(255_200_61/0.5),0_0.5cqmin_0_var(--ink)]',
      )}
    >
      {badge.text}
    </p>
  )
}
