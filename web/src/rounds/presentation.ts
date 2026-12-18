import type { Lineup, RoundTypeView } from '@/generated/messages'

const LINEUP_LABELS: Record<Lineup, string> = {
  ONE_ON_ONE: 'Eins gegen eins',
  TEAM_VS_TEAM: 'Team gegen Team',
  EVERYONE: 'Alle gleichzeitig',
  IN_TURN: 'Reihum',
}

export function lineupLabel(lineup: Lineup): string {
  return LINEUP_LABELS[lineup]
}

/** The facts line of a game, for example "Team gegen Team · ca. 10 Min.". */
export function factsLine(roundType: Pick<RoundTypeView, 'lineup' | 'minutes'>): string {
  return `${lineupLabel(roundType.lineup)} · ca. ${roundType.minutes} Min.`
}
