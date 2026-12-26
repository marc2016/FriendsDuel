import { useContext } from 'react'
import { ShowMomentsContext, useKeptAcrossViews, usePlaying } from '@/connection/showMoments'
import { AUDIENCE_SECONDS, strongestReaction } from '@/rounds/audience'

/** What the audience is doing right now; it reacts only to what happens live. */
export function useAudience() {
  const latest = useKeptAcrossViews(strongestReaction(useContext(ShowMomentsContext)))
  return usePlaying(latest, latest ? AUDIENCE_SECONDS[latest.reaction] * 1000 : 0)?.reaction
}
