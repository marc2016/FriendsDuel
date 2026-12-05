import type { PosterRoundView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const roundScores = ({ scores }: PosterRoundView) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${scores[team] ?? 0}`)
    .join(' · ')

export const posterName = ({ posterNumber, posterCount }: PosterRoundView) =>
  `Plakat ${posterNumber} von ${posterCount}`
