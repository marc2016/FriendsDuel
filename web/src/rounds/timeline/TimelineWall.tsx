import type { TimelineView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { OpenCard, RevealText } from '@/rounds/timeline/OpenCard'
import { TimelineBoard } from '@/rounds/timeline/TimelineBoard'
import { pointsOfBothTeams, stakeLine, taskLine, tipLines } from '@/rounds/timeline/timelineText'

type TimelineWallProps = {
  view: TimelineView
  onChoose?: (gap: number) => void
  /** On the own screen, where the gaps take clicks. */
  own?: boolean
}

/** The whole game on a large screen: the card in play, the line below it and what the team says. */
export function TimelineWall({ view, onChoose, own }: TimelineWallProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-[1cqmin] overflow-hidden p-[1cqmin]">
      {view.teamAtTurn && (
        <p
          className={cn(
            'text-center text-[max(1rem,3.8cqmin)] leading-tight font-semibold',
            TEAM_COLOURS[view.teamAtTurn].name,
          )}
        >
          {taskLine(view)}
        </p>
      )}
      <OpenCard view={view} size="large" />
      {view.reveal && <RevealText view={view} size="large" />}
      <TimelineBoard view={view} onChoose={onChoose} own={own} />
      <div className="text-center text-[max(1rem,3.2cqmin)] leading-tight">
        {!view.reveal && (
          <>
            <p>{tipLines(view).join(' · ')}</p>
            <p className="text-muted-foreground [@container_round-view_(max-height:30rem)]:hidden">
              {stakeLine(view)}
            </p>
          </>
        )}
        <RoundPoints view={view} />
      </div>
    </div>
  )
}

/** The points of the round so far; the boards of the teams count them once the round is over. */
export function RoundPoints({ view, className }: { view: TimelineView; className?: string }) {
  return (
    <p className={className} data-testid="round-points">
      Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
    </p>
  )
}
