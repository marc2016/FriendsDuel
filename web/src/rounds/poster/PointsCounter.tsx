import { useCountUp } from '@/components/useCountUp'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { PosterRoundView } from '@/generated/messages'
import { isPosterEffect, usePosterShowMoment } from '@/rounds/poster/posterEffects'
import { GoldCounter } from '@/rounds/show/GoldCounter'

const isDrop = isPosterEffect('pointsDropped', 'helpShown')

// The points still to win count down as the poster gets sharper, and drop once the help shows.
export function PointsCounter({ view }: { view: PosterRoundView }) {
  const drop = useShowMomentKeptAcrossViews(isDrop)
  const dropping = usePosterShowMoment('pointsDropped', 'helpShown')
  const shownPoints = useCountUp(view.pointsNow, drop?.id)
  return (
    <div className="flex flex-col items-center">
      <p className="sr-only">{view.pointsNow} Punkte</p>
      <GoldCounter
        label="Punkte"
        value={shownPoints}
        bumpKey={dropping?.id}
        testId="points-count"
        large
        className="min-w-[34cqmin]"
      />
    </div>
  )
}
