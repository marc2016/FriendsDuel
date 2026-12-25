import { useFullGameArea } from '@/lib/fullGameArea'
import { useWideScreen } from '@/lib/useWideScreen'
import type { Team, TeamView } from '@/generated/messages'

// More figures side by side leave too little width above each of them for a word or a sentence.
const MOST_IN_A_TEAM = 4

/** The players of all teams, each with the own team. */
export function playersOf(teams: TeamView[]) {
  return teams.flatMap((team) => team.players.map(({ nickname }) => ({ nickname, team: team.id })))
}

/** Whether a longer text, such as a clue or a name, fits above every head of a large screen. */
export function roomAboveHeads(players: { team: Team }[]) {
  return (['RED', 'BLUE'] as const).every(
    (team) => players.filter((player) => player.team === team).length <= MOST_IN_A_TEAM,
  )
}

/** Whether the own screen shows the figures of both teams: a large one does, unless the wall fills it. */
export function useFiguresShown() {
  const wide = useWideScreen()
  const full = useFullGameArea()
  return wide && !full
}
