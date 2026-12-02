import type { Team } from '@/generated/messages'

export const TEAM_COLOURS: Record<
  Team,
  { team: string; choice: string; panel: string; name: string }
> = {
  RED: {
    team: '[--team:var(--team-red)]',
    choice: 'border-team-red has-checked:bg-team-red',
    panel: 'border-t-team-red',
    name: 'text-team-red-soft',
  },
  BLUE: {
    team: '[--team:var(--team-blue)]',
    choice: 'border-team-blue has-checked:bg-team-blue',
    panel: 'border-t-team-blue',
    name: 'text-team-blue-soft',
  },
}
