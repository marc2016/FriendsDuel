import type { Team } from '@/generated/messages'

export const TEAM_COLOURS: Record<
  Team,
  { team: string; glass: string; choice: string; name: string }
> = {
  RED: {
    team: '[--team:var(--team-red)]',
    glass:
      'panel-team [--team:var(--team-red)] [--team-on-deep:var(--team-red-on-deep)] [--team-number:var(--team-red-number)] [--team-deep:var(--team-red-deep)] [--team-edge:var(--team-red-edge)] [--team-edge-top:var(--team-red-edge-top)]',
    choice: 'border-team-red has-checked:bg-team-red',
    name: 'text-team-red-soft',
  },
  BLUE: {
    team: '[--team:var(--team-blue)]',
    glass:
      'panel-team [--team:var(--team-blue)] [--team-on-deep:var(--team-blue-on-deep)] [--team-number:var(--team-blue-number)] [--team-deep:var(--team-blue-deep)] [--team-edge:var(--team-blue-edge)] [--team-edge-top:var(--team-blue-edge-top)]',
    choice: 'border-team-blue has-checked:bg-team-blue',
    name: 'text-team-blue-soft',
  },
}
