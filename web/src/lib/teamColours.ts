import type { Team } from '@/generated/messages'

export const TEAM_COLOURS: Record<
  Team,
  { team: string; glass: string; choice: string; name: string }
> = {
  RED: {
    team: '[--team:var(--team-red)]',
    glass:
      'panel-team [--team:var(--team-red)] [--team-soft:var(--team-red-soft)] [--team-deep:var(--team-red-deep)]',
    choice: 'border-team-red has-checked:bg-team-red',
    name: 'text-team-red-soft',
  },
  BLUE: {
    team: '[--team:var(--team-blue)]',
    glass:
      'panel-team [--team:var(--team-blue)] [--team-soft:var(--team-blue-soft)] [--team-deep:var(--team-blue-deep)]',
    choice: 'border-team-blue has-checked:bg-team-blue',
    name: 'text-team-blue-soft',
  },
}
