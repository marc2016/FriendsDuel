import { createContext, useContext, useEffect, useState } from 'react'
import type {
  EveningFinished,
  RoundEffectOccurred,
  RoundStarted,
  ScoreChanged,
  ScoreCorrected,
  ServerMessageUnion,
} from '@/generated/messages'

export type ShowMoment =
  RoundEffectOccurred | ScoreChanged | ScoreCorrected | RoundStarted | EveningFinished

const SHOW_MOMENT_TYPES: ReadonlySet<ServerMessageUnion['type']> = new Set<ShowMoment['type']>([
  'roundEffect',
  'scoreChanged',
  'scoreCorrected',
  'roundStarted',
  'eveningFinished',
])

export function isShowMoment(message: ServerMessageUnion): message is ShowMoment {
  return SHOW_MOMENT_TYPES.has(message.type)
}

export type NumberedShowMoment = { id: number; moment: ShowMoment }

export const ShowMomentsContext = createContext<NumberedShowMoment[]>([])

export function useLatestShowMoment(matches: (moment: ShowMoment) => boolean) {
  return useContext(ShowMomentsContext)
    .filter(({ moment }) => matches(moment))
    .at(-1)
}

export function useShowMomentKeptAcrossViews(matches: (moment: ShowMoment) => boolean) {
  const latest = useLatestShowMoment(matches)
  const [last, setLast] = useState(latest)
  if (latest && latest !== last) {
    setLast(latest)
  }
  return latest ?? last
}

export function usePlayingShowMoment(
  matches: (moment: ShowMoment) => boolean,
  durationMillis: number,
) {
  const last = useShowMomentKeptAcrossViews(matches)
  const [endedId, setEndedId] = useState<number>()

  useEffect(() => {
    if (!last) {
      return
    }
    const ending = setTimeout(() => setEndedId(last.id), durationMillis)
    return () => clearTimeout(ending)
  }, [last, durationMillis])

  return last && last.id !== endedId ? last : undefined
}
