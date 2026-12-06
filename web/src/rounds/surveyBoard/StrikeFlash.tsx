import { usePlayingShowMoment } from '@/connection/showMoments'
import type { SurveyBoardStruck } from '@/generated/messages'
import { Cross } from '@/rounds/show/Cross'
import { isSurveyBoardEffect } from '@/rounds/surveyBoard/useLatestEffect'

const SHOWN_MILLIS = 1300

export function StrikeFlash() {
  const playing = usePlayingShowMoment(isSurveyBoardEffect('struck'), SHOWN_MILLIS)
  if (playing?.moment.type !== 'roundEffect') {
    return null
  }
  const { count } = playing.moment.effect as SurveyBoardStruck
  return (
    <div
      key={playing.id}
      aria-hidden
      data-testid="strike-flash"
      className="flash-backdrop pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-[3cqmin] rounded-[3cqmin] motion-reduce:hidden motion-safe:animate-strike-flash"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="size-[min(40cqmin,30cqw)] text-team-red drop-shadow-[0_0_3cqmin_var(--team-red)]"
        >
          <Cross outlined />
        </span>
      ))}
    </div>
  )
}
