import { useRef, type ReactNode } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Scoreboard } from '@/components/Scoreboard'
import { CloseTeams } from '@/components/stage/CloseTeams'
import { OwnTeams } from '@/components/stage/OwnTeams'
import { StudioWall } from '@/components/stage/StudioWall'
import type { RoomView } from '@/generated/messages'
import { HostFigure } from '@/looks/host/HostFigure'
import { playersOf } from '@/lib/roomAboveHeads'
import { spotlitIn } from '@/lib/atTurn'
import { useFullGameArea } from '@/lib/fullGameArea'
import { OnTelevisionProvider, showHereToo, useShownHereToo } from '@/lib/television'
import { useFitOnPhone } from '@/lib/useFitOnPhone'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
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
  /** What stands there instead while the show takes its time around a question. */
  pace?: string | null
  /** The answer field; a large screen has it in the bar at the bottom instead (issue 212). */
  input?: ReactNode
  /** Stands in the upper right corner of the wall, such as the menu of the room admin on a phone. */
  corner?: ReactNode
  children: ReactNode
}

/**
 * The game page of a round with a task panel (issues 206 and 212): the player stands in the TV
 * studio. The task is on the big wall, the teams stand at their desks with their points, and a lamp
 * beside each figure tells who is done. A large screen shows both teams, a phone the own one, in one
 * line how far the other one is, and the answer field below them. Around a playing field the camera is
 * closer (issue 215): the teams stand left and right of the wall, on a phone only their points. In
 * full screen the wall takes the room of the teams as well (issue 338). While a television shows the
 * room, a phone leaves the question to it and is the desk alone (issue 224).
 */
export function TaskPanelMain({
  room,
  taskPanel,
  pauseNotice,
  problem,
  timer,
  atTurn,
  pace,
  input,
  corner,
  children,
}: TaskPanelMainProps) {
  const wide = useWideScreen()
  const full = useFullGameArea()
  const page = useRef<HTMLElement>(null)
  const match = room.match!
  const round = match.round!
  const finished = taskPanel.finished?.(round.content)
  const teamsShown = finished !== null
  const spotlit = finished ? [] : spotlitIn(room)
  const notes = taskPanel.figures?.(round.content, playersOf(room.teams))
  const close = taskPanel.camera === 'close'
  const shownHereToo = useShownHereToo()
  const onTelevision =
    !wide && !full && room.watched && (taskPanel.onTelevision?.(round.content) ?? false)
  const atTheDesk = onTelevision && !shownHereToo
  useFitOnPhone(page, !wide || (full && !close), full)
  // That everybody plays at once needs no words, and beside the lit figures of a large screen the
  // names are for screen readers alone.
  const turn = finished || round.everyoneAtTurn ? null : atTurn
  const seen = turn !== null && turn !== undefined && !(wide && !full && spotlit.length > 0)
  const words = pace ?? turn
  const lights = (timer || words) && (
    <div
      className={cn(
        'light-strip-row flex flex-wrap items-center gap-x-4 px-3 py-1',
        !timer && !pace && !seen && 'sr-only',
      )}
    >
      {words && (
        <p className={cn('light-strip-turn wrap-anywhere', !pace && !seen && 'sr-only')}>{words}</p>
      )}
      {timer && <div className="min-w-32 flex-1">{timer}</div>}
    </div>
  )
  const wall = (
    <StudioWall
      round={round}
      roundTypes={room.roundTypes}
      corner={corner}
      progress={taskPanel.progress?.(round.content)}
    >
      <section
        aria-label="Runde"
        className={cn('flex flex-1 flex-col justify-center p-2', !close && 'md:px-8')}
      >
        <OnTelevisionProvider value={atTheDesk}>{children}</OnTelevisionProvider>
        {onTelevision && (
          <div className="on-television">
            {atTheDesk && <p>Schau auf den Fernseher!</p>}
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => showHereToo(!shownHereToo)}
            >
              {shownHereToo ? 'Nur am Fernseher zeigen' : 'Auch hier zeigen'}
            </Button>
          </div>
        )}
      </section>
    </StudioWall>
  )

  return (
    <main
      ref={page}
      data-testid="own-studio"
      data-full={full || undefined}
      data-at-the-desk={atTheDesk || undefined}
      className="own-studio own-game mx-auto flex min-h-[calc(var(--screen-height,100dvh)-var(--footer-height,0px))] w-full max-w-md flex-col gap-2 px-4 py-2 md:max-w-7xl md:gap-3 md:px-8 md:py-4"
    >
      {(pauseNotice || problem) && (
        <div className="studio-notices">
          {pauseNotice}
          {problem && <Problem>{problem}</Problem>}
        </div>
      )}
      {close ? (
        <div className="own-studio-close">
          <div className="own-studio-centre">
            {wall}
            {lights}
          </div>
          {!full && (
            <CloseTeams
              room={room}
              finished={finished ?? undefined}
              spotlit={spotlit}
              notes={notes}
            />
          )}
        </div>
      ) : (
        <>
          {wall}
          {lights}
          {!full && teamsShown && (
            <OwnTeams
              room={room}
              finished={finished}
              spotlit={spotlit}
              notes={notes}
              host={
                <div aria-hidden="true" data-stage-part="host" className="own-studio-host">
                  <HostFigure />
                </div>
              }
            />
          )}
          {!full && !teamsShown && <Scoreboard scores={match.scores} />}
        </>
      )}
      {input}
    </main>
  )
}
