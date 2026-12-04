import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { SurveyBoardEffectUnion } from '@/generated/messages'

export function isSurveyBoardEffect(type: SurveyBoardEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'surveyBoard' &&
    (moment.effect as SurveyBoardEffectUnion).type === type
}

export function useLatestEffect<T extends SurveyBoardEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isSurveyBoardEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<SurveyBoardEffectUnion, { type: T }>,
      }
    : undefined
}
