import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { MusicQuizEffectUnion } from '@/generated/messages'

export function isMusicQuizEffect(type: MusicQuizEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'musicQuiz' &&
    (moment.effect as MusicQuizEffectUnion).type === type
}

export function useLatestMusicEffect<T extends MusicQuizEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isMusicQuizEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<MusicQuizEffectUnion, { type: T }>,
      }
    : undefined
}
