import { ScoreSign } from '@/components/stage/ScoreSign'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import type { FigureNotes } from '@/rounds/roundTypes'

type CloseTeamsProps = {
  room: RoomView
  finished?: Record<string, boolean>
  spotlit?: string[]
  notes?: FigureNotes
}

/**
 * The teams beside the tall wall of a game with a playing field, on the screen of a player: a large
 * screen shows them left and right with their points above them, a phone the points alone, because
 * the field and the controls need its room.
 */
export function CloseTeams({ room, finished, spotlit, notes }: CloseTeamsProps) {
  const wide = useWideScreen()
  const { scores } = room.match!
  if (!wide) {
    return (
      <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
        {scores.map((score) => (
          <ScoreSign key={score.team} score={score} />
        ))}
      </section>
    )
  }
  return (
    <section aria-label="Punktestand" className="contents">
      {room.teams.map((team) => {
        const score = scores.find((each) => each.team === team.id)
        return (
          <div
            key={team.id}
            data-team={team.id}
            data-stage-part={team.id}
            className="own-studio-side"
          >
            {score && <ScoreSign score={score} />}
            <TeamPodium
              team={team}
              size="tv"
              stacked
              finished={finished}
              spotlit={spotlit}
              notes={notes}
            />
          </div>
        )
      })}
    </section>
  )
}
