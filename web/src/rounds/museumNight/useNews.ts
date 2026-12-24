import { usePlayingShowMoment } from '@/connection/showMoments'
import type { MuseumNightEffectUnion } from '@/generated/messages'
import { newsText } from './museumNightText'

const NEWS_MILLIS = 3500

/** The latest event in the museum in words, as long as it is news. */
export function useNews() {
  const latest = usePlayingShowMoment((moment) => moment.type === 'roundEffect', NEWS_MILLIS)
  return latest?.moment.type === 'roundEffect'
    ? newsText(latest.moment.effect as MuseumNightEffectUnion)
    : undefined
}
