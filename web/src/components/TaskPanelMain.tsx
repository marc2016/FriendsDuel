import type { ReactNode } from 'react'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { LitPanel } from '@/components/LitPanel'
import { Problem } from '@/components/Problem'
import { RoundStartBand } from '@/components/RoundStartBand'
import { Scoreboard } from '@/components/Scoreboard'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { useRoundStarted } from '@/connection/entrances'
import type { RoomView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { ownTeamIn } from '@/lib/viewer'
import { nameOfRoundType, type TaskPanel } from '@/rounds/roundTypes'

type TaskPanelMainProps = {
  room: RoomView
  taskPanel: TaskPanel
  pauseNotice?: ReactNode
  problem?: string
  children: ReactNode
}

/**
 * The game page of a round with a task panel (issue 206): name and scores on top, one panel for the
 * whole task, and the teams on the floor below it, each with a bubble above its figure. A large
 * screen shows both teams, a phone the own one and in one line how far the other one is.
 */
export function TaskPanelMain({
  room,
  taskPanel,
  pauseNotice,
  problem,
  children,
}: TaskPanelMainProps) {
  const match = room.match!
  const round = match.round!
  const roundStarted = useRoundStarted()
  const wide = useWideScreen()
  const ownTeam = ownTeamIn(room)
  const finished = taskPanel.finished(round.content)
  const progress = taskPanel.progress?.(round.content)
  const otherTeams = room.teams.filter((team) => team.id !== ownTeam.id)
  const podium = (team: TeamView) => (
    <TeamPodium
      key={team.id}
      team={team}
      size={wide ? 'floor' : 'floorCompact'}
      finished={finished ?? undefined}
    />
  )

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-7xl md:px-8 md:py-4">
      <header className="flex flex-col gap-2 md:flex-row-reverse md:items-center md:justify-between md:gap-12">
        <LitPanel className="match-scores p-3 md:w-2/5">
          <Scoreboard scores={match.scores} />
        </LitPanel>
        <div className="match-round-line flex flex-1 items-center justify-between gap-x-4 text-sm text-muted-foreground">
          <p
            className={cn(
              'flex flex-1 items-baseline justify-between gap-x-4 leading-tight md:flex-col',
              roundStarted && 'motion-safe:animate-pop',
            )}
          >
            <span className="font-display text-2xl tracking-wide text-gold uppercase md:text-3xl">
              {nameOfRoundType(room.roundTypes, round.roundType)}
            </span>
            <span className="text-right tracking-normal">
              <span className="max-md:sr-only">
                Runde {round.number} von {round.count}
                {progress && ' · '}
              </span>
              {progress && <span>{progress}</span>}
            </span>
          </p>
          <HowOftenItCounts multiplier={round.multiplier} />
        </div>
      </header>
      {pauseNotice}
      {problem && <Problem>{problem}</Problem>}
      <section aria-label="Runde" className="panel p-3 md:px-10 md:py-5">
        {children}
      </section>
      {finished && (
        <div className="relative mt-auto">
          <RoundStartBand />
          {wide ? (
            <div className="grid grid-cols-2 items-end gap-x-10">{room.teams.map(podium)}</div>
          ) : (
            <>
              {podium(ownTeam)}
              {otherTeams.map((team) => (
                <TeamProgress key={team.id} team={team} finished={finished} />
              ))}
            </>
          )}
        </div>
      )}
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
