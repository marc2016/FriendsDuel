import type { ReactNode } from 'react'
import { useTypingInAField } from '@/components/FooterBar'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { ownTeamIn } from '@/lib/viewer'
import type { FigureNotes } from '@/rounds/roundTypes'

// On a phone a larger team stands in two rows, or nobody could read the names.
const MOST_IN_ONE_ROW = 6

type OwnTeamsProps = {
  room: RoomView
  /** Whether each player is done; a lamp beside the figure says so. */
  finished?: Record<string, boolean>
  spotlit?: string[]
  notes?: FigureNotes
  /** The host between the desks of a large screen. */
  host: ReactNode
}

/**
 * The teams below the wall on the screen of a player: a large screen shows both at their desks with
 * their points, a phone the own one and in one line how far the other one is.
 */
export function OwnTeams({ room, finished, spotlit, notes, host }: OwnTeamsProps) {
  const wide = useWideScreen()
  const typing = useTypingInAField()
  const { scores } = room.match!
  const ownTeam = ownTeamIn(room)
  const podium = (team: TeamView) => (
    <TeamPodium
      key={team.id}
      team={team}
      size={wide || team.players.length <= MOST_IN_ONE_ROW ? 'desk' : 'hero'}
      score={wide ? scores.find((score) => score.team === team.id) : undefined}
      finished={finished}
      spotlit={spotlit}
      notes={wide ? notes : undefined}
    />
  )
  if (wide) {
    return (
      <section aria-label="Punktestand" className="own-studio-teams">
        {room.teams.map(podium)}
        {host}
      </section>
    )
  }
  // The keyboard of a phone leaves room for the question and the field, not for the teams.
  return (
    <div className={cn('own-teams flex flex-col gap-3', typing && 'hidden')}>
      <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
        {scores.map((score) => (
          <ScoreSign key={score.team} score={score} />
        ))}
      </section>
      <div className="own-teams-figures">
        {podium(ownTeam)}
        {finished &&
          room.teams
            .filter((team) => team.id !== ownTeam.id)
            .map((team) => <TeamProgress key={team.id} team={team} finished={finished} />)}
      </div>
    </div>
  )
}

function TeamProgress({ team, finished }: { team: TeamView; finished: Record<string, boolean> }) {
  const playing = team.players.filter(({ nickname }) => nickname in finished)
  const done = playing.filter(({ nickname }) => finished[nickname]).length
  return (
    <p className="own-teams-progress mt-2 flex justify-between bg-card px-3 py-1">
      <span className={TEAM_COLOURS[team.id].name}>Team {team.name}</span>
      <span>
        {done} von {playing.length} fertig
      </span>
    </p>
  )
}
