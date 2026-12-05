import { useCountUp } from '@/components/useCountUp'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { SurveyBoardRevealed, SurveyBoardView } from '@/generated/messages'
import { GoldCounter } from '@/rounds/show/GoldCounter'
import { isSurveyBoardEffect, useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

const isReveal = isSurveyBoardEffect('revealed')

export function PotCounter({ view }: { view: SurveyBoardView }) {
  const reveal = useShowMomentKeptAcrossViews(isReveal)
  const scoring = useLatestEffect('revealed')
  const revealed =
    reveal?.moment.type === 'roundEffect'
      ? (reveal.moment.effect as SurveyBoardRevealed)
      : undefined
  const revealedPoints = revealed?.scored
    ? (view.slots.find((slot) => slot.position === revealed.position)?.points ?? 0)
    : 0
  const shownPot = useCountUp(view.pot, reveal?.id, view.pot - revealedPoints)
  return (
    <div className="flex flex-col items-center">
      <p className="sr-only">Topf: {view.pot}</p>
      <GoldCounter
        label="Topf"
        value={shownPot}
        bumpKey={scoring?.effect.scored ? scoring.id : undefined}
        testId="pot-count"
      />
    </div>
  )
}
