import type { Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const pointsOfBothTeams = (points: Partial<Record<Team, number>>) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${points[team] ?? 0}`)
    .join(' · ')

/** Whom somebody voted for. */
export const asVote = (suspect: string) => `für ${suspect}`
