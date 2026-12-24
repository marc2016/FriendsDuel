import type { Team, TeamView } from '@/generated/messages'
import { SOFA, seatsOf } from '@/looks/studioRoom/studioRoom'
import type { BreakView } from './BreakPicture'

/** The names below the sofas, each in the middle of its seat; the own name or `highlighted` glows. */
export function SeatNames({
  teams,
  view,
  onlyTeam,
  highlighted,
}: {
  teams: TeamView[]
  view: BreakView
  onlyTeam?: Team
  highlighted?: string
}) {
  return (
    <ul aria-label="Auf den Sofas" className="break-seats">
      {teams
        .filter((team) => !onlyTeam || team.id === onlyTeam)
        .flatMap((team) => {
          const sofa = team.id === 'RED' ? SOFA.red : SOFA.blue
          const seats = seatsOf(team.players.length, sofa.left, sofa.width)
          return team.players.map((player, place) => (
            <li
              key={player.nickname}
              data-self={player.self || undefined}
              data-highlighted={
                (highlighted === undefined ? player.self : player.nickname === highlighted) ||
                undefined
              }
              className="break-seat-name"
              style={{
                left: `${((seats[place] - view.shots.talk.x) / view.width) * 100}%`,
                maxWidth: `${((seats.length > 1 ? seats[1] - seats[0] : sofa.width) / view.width) * 100}%`,
                top: `${((104 - view.shots.talk.y) / view.height) * 100}%`,
              }}
            >
              {player.nickname}
            </li>
          ))
        })}
    </ul>
  )
}
