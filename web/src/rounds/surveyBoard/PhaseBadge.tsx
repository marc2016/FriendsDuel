import type { SurveyBoardView, Team } from '@/generated/messages'
import { ShowBadge, type Badge } from '@/rounds/show/ShowBadge'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'

function teamPlays(team: Team | null): Badge | null {
  return team && { text: `Team ${TEAM_NAMES[team]} spielt`, team }
}

function potFor(team: Team | null): Badge | null {
  return team && { text: `Topf für Team ${TEAM_NAMES[team]}`, team }
}

function badgeOf({ phase, controlTeam, stealingTeam, potWinner }: SurveyBoardView): Badge | null {
  switch (phase) {
    case 'INTRO':
      return { text: 'Gleich geht’s los' }
    case 'BUZZING':
      return { text: 'Buzzer frei!' }
    case 'FACEOFF_ANSWER':
      return { text: 'Duell' }
    case 'VERDICT':
      return potFor(potWinner) ?? teamPlays(controlTeam) ?? { text: 'Duell' }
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

export function PhaseBadge({ view }: { view: SurveyBoardView }) {
  const badge = badgeOf(view)
  return badge && <ShowBadge badge={badge} />
}
