import type { PosterRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { HelpTiles } from '@/rounds/poster/HelpTiles'
import { posterName, roundScores } from '@/rounds/poster/names'
import { PointsCounter } from '@/rounds/poster/PointsCounter'
import { PosterPhaseBadge } from '@/rounds/poster/PosterPhaseBadge'
import { PosterResult } from '@/rounds/poster/PosterResult'
import { PosterFrame, PosterTitle } from '@/rounds/poster/PosterStage'
import { WrongTitleFlash } from '@/rounds/poster/WrongTitleFlash'
import { WrongTitles } from '@/rounds/poster/WrongTitles'

// A poster as a show on the TV: the poster framed on the stage, the show beside it.
// Who is at turn, the time and the scores of the evening stay with the frame.
export function PosterStudio({ view }: { view: PosterRoundView }) {
  return (
    <>
      <div className="relative flex min-h-0 flex-1 gap-[3cqmin]">
        <PosterFrame view={view} />
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-[2.4cqmin]',
            view.solution && 'pb-[26cqmin]',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-[2cqmin]">
            <p className="min-w-0 text-round-label font-semibold tracking-[0.2em] wrap-anywhere text-muted-foreground uppercase">
              {posterName(view)}
            </p>
            <PosterPhaseBadge view={view} />
          </div>
          <div className="flex min-h-0 flex-1 flex-col justify-center gap-[2.4cqmin]">
            {view.solution ? (
              <PosterResult solution={view.solution} />
            ) : (
              <PointsCounter view={view} />
            )}
            {view.options && <HelpTiles options={view.options} />}
            <WrongTitles view={view} />
          </div>
          <div className="flex flex-wrap items-baseline justify-end gap-x-[1cqmin] text-right text-round-caption wrap-anywhere text-muted-foreground">
            <span>Punkte dieser Runde:</span>
            <p>{roundScores(view)}</p>
          </div>
        </div>
        <PosterTitle view={view} />
      </div>
      <WrongTitleFlash />
    </>
  )
}
