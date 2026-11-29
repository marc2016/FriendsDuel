import { createContext, useContext } from 'react'
import type { RoundEffectOccurred, ScoreChanged } from '@/generated/messages'

export type ShowMoment = RoundEffectOccurred | ScoreChanged

export type NumberedShowMoment = { id: number; moment: ShowMoment }

export const ShowMomentsContext = createContext<NumberedShowMoment[]>([])

export function useLatestShowMoment(matches: (moment: ShowMoment) => boolean) {
  return useContext(ShowMomentsContext)
    .filter(({ moment }) => matches(moment))
    .at(-1)
}
