import type { Team } from '@/generated/messages'

export const TEAM_COLOURS: Record<Team, { choice: string; panel: string; name: string }> = {
  RED: {
    choice: 'border-team-red has-checked:bg-team-red',
    panel: 'border-t-team-red',
    name: 'text-team-red-soft',
  },
  BLUE: {
    choice: 'border-team-blue has-checked:bg-team-blue',
    panel: 'border-t-team-blue',
    name: 'text-team-blue-soft',
  },
}
