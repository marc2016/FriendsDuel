import { useCountUp } from '@/components/useCountUp'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { SurveyBoardRevealed, SurveyBoardView } from '@/generated/messages'
import { cn } from '@/lib/utils'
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
  const bumping = scoring?.effect.scored === true
  return (
    <div className="flex flex-col items-center">
      <p className="sr-only">Topf: {view.pot}</p>
      <div
        aria-hidden
        className="relative flex min-w-[24cqmin] flex-col items-center rounded-[2cqmin] border-[0.5cqmin] border-gold bg-ink px-[3cqmin] pt-[0.6cqmin] pb-[0.4cqmin] shadow-[0_0_3cqmin_rgb(255_200_61/0.45),inset_0_0_2cqmin_rgb(255_200_61/0.18),0_0.7cqmin_0_var(--ink)]"
      >
        <span className="text-[2.2cqmin] font-semibold tracking-[0.3em] text-gold/80 uppercase">
          Topf
        </span>
        <span
          key={bumping ? scoring.id : 'still'}
          data-testid="pot-count"
          className={cn(
            'font-display text-[10cqmin] leading-none text-gold tabular-nums [text-shadow:0_0_2.5cqmin_rgb(255_200_61/0.6)]',
            bumping && 'motion-safe:animate-pot-bump',
          )}
        >
          {shownPot}
        </span>
      </div>
    </div>
  )
}
