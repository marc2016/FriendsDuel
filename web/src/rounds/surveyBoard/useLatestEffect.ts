import { useLatestShowMoment } from '@/connection/showMoments'
import type { SurveyBoardEffectUnion } from '@/generated/messages'

export function useLatestEffect<T extends SurveyBoardEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(
    (moment) =>
      moment.type === 'roundEffect' &&
      moment.roundType === 'surveyBoard' &&
      (moment.effect as SurveyBoardEffectUnion).type === type,
  )
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<SurveyBoardEffectUnion, { type: T }>,
      }
    : undefined
}
