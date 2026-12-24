import { WallCaption } from '@/components/stage/WallTexts'
import type { TimelineView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { NO_CARDS, pointsOfBothTeams, progress } from '@/rounds/timeline/timelineText'
import { TimelineWall } from '@/rounds/timeline/TimelineWall'

export function TimelineSpectatorView({ content }: SpectatorViewProps) {
  const view = content as TimelineView
  if (view.cardCount === 0 || view.phase === 'over') {
    return (
      <p className="m-auto text-center font-display text-[6cqmin]">
        {view.cardCount === 0 ? NO_CARDS : pointsOfBothTeams(view.roundPoints)}
      </p>
    )
  }
  return (
    <div className="flex h-full w-full flex-col">
      <WallCaption>{progress(view)}</WallCaption>
      <div className="min-h-0 flex-1">
        <TimelineWall view={view} />
      </div>
    </div>
  )
}
