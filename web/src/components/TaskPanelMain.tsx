import type { ReactNode } from 'react'
import { useTypingInAField } from '@/components/FooterBar'
import { Problem } from '@/components/Problem'
import { Scoreboard } from '@/components/Scoreboard'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { StudioWall } from '@/components/stage/StudioWall'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { ownTeamIn } from '@/lib/viewer'
import { HostFigure } from '@/looks/host/HostFigure'
import type { TaskPanel } from '@/rounds/roundTypes'

type TaskPanelMainProps = {
  room: RoomView
  taskPanel: TaskPanel
  pauseNotice?: ReactNode
  problem?: string
  /** The running time limit as a strip of lights below the wall. */
  timer?: ReactNode
  /** Who is at turn, beside the time in games without lamps. */
  atTurn?: string | null
  spotlit?: string[]
  /** The answer field; a large screen has it in the bar at the bottom instead (issue 212). */
  input?: ReactNode
  children: ReactNode
}

/**
 * The game page of a round with a task panel (issues 206 and 212): the player stands in the TV
 * studio. The task is on the big wall, the teams stand at their desks with their points, and a lamp
 * beside each figure tells who is done. A large screen shows both teams, a phone the own one, in one
 * line how far the other one is, and the answer field below them.
 */
export function TaskPanelMain({
  room,
  taskPanel,
  pauseNotice,
  problem,
  timer,
  atTurn,
  spotlit,
  input,
  children,
}: TaskPanelMainProps) {
  const match = room.match!
  const round = match.round!
  const wide = useWideScreen()
  const typing = useTypingInAField()
  const ownTeam = ownTeamIn(room)
  const finished = taskPanel.finished?.(round.content)
  const teamsShown = finished !== null
  const otherTeams = room.teams.filter((team) => team.id !== ownTeam.id)
  const scoreOf = (team: TeamView) => match.scores.find((score) => score.team === team.id)
  const podium = (team: TeamView) => (
    <TeamPodium
      key={team.id}
      team={team}
      size="desk"
      score={wide ? scoreOf(team) : undefined}
      finished={finished ?? undefined}
      spotlit={spotlit}
    />
  )

  return (
    <main
      data-testid="own-studio"
      className="own-studio mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-2 px-4 py-2 md:max-w-7xl md:gap-3 md:px-8 md:py-4"
    >
      {pauseNotice}
      {problem && <Problem>{problem}</Problem>}
      <StudioWall
        round={round}
        roundTypes={room.roundTypes}
        progress={taskPanel.progress?.(round.content)}
      >
        <section aria-label="Runde" className="flex flex-1 flex-col justify-center p-2 md:px-8">
          {children}
        </section>
      </StudioWall>
      {(timer || (!finished && atTurn)) && (
        <div className="light-strip-row flex flex-wrap items-center gap-x-4 px-3 py-1">
          {!finished && atTurn && <p className="wrap-anywhere">{atTurn}</p>}
          {timer && <div className="min-w-32 flex-1">{timer}</div>}
        </div>
      )}
      {/* The keyboard of a phone leaves room for the question and the field, not for the teams. */}
      {teamsShown && wide && (
        <section aria-label="Punktestand" className="own-studio-teams">
          {room.teams.map(podium)}
          <div aria-hidden="true" className="own-studio-host">
            <HostFigure />
          </div>
        </section>
      )}
      {teamsShown && !wide && (
        <div className={cn('flex flex-col gap-3', typing && 'hidden')}>
          <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
            {match.scores.map((score) => (
              <ScoreSign key={score.team} score={score} />
            ))}
          </section>
          <div>
            {podium(ownTeam)}
            {finished &&
              otherTeams.map((team) => (
                <TeamProgress key={team.id} team={team} finished={finished} />
              ))}
          </div>
        </div>
      )}
      {!teamsShown && <Scoreboard scores={match.scores} />}
      {input}
    </main>
  )
}

function TeamProgress({ team, finished }: { team: TeamView; finished: Record<string, boolean> }) {
  const playing = team.players.filter(({ nickname }) => nickname in finished)
  const done = playing.filter(({ nickname }) => finished[nickname]).length
  return (
    <p className="mt-2 flex justify-between bg-card px-3 py-1">
      <span className={TEAM_COLOURS[team.id].name}>Team {team.name}</span>
      <span>
        {done} von {playing.length} fertig
      </span>
    </p>
  )
}
