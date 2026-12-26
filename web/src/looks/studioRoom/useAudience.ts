import { useContext } from 'react'
import { ShowMomentsContext, useKeptAcrossViews, usePlaying } from '@/connection/showMoments'
import { AUDIENCE_SECONDS, strongestReaction } from '@/rounds/audience'

/** What the audience is doing right now; it reacts only to what happens live. */
export function useAudience() {
  const latest = useKeptAcrossViews(strongestReaction(useContext(ShowMomentsContext)))
  const delayMillis = latest?.delayMillis ?? 0
  const waiting = usePlaying(latest, delayMillis)
  const playing = usePlaying(
    latest,
    latest ? delayMillis + AUDIENCE_SECONDS[latest.reaction] * 1000 : 0,
  )
  return waiting && delayMillis > 0 ? undefined : playing?.reaction
}
