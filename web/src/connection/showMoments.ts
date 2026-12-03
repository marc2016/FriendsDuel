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

export function useKeptAcrossViews<T extends { id: number }>(latest: T | undefined) {
  const [last, setLast] = useState(latest)
  if (latest && latest.id !== last?.id) {
    setLast(latest)
  }
  return latest ?? last
}

export function useShowMomentKeptAcrossViews(matches: (moment: ShowMoment) => boolean) {
  return useKeptAcrossViews(useLatestShowMoment(matches))
}

export function usePlaying<T extends { id: number }>(last: T | undefined, durationMillis: number) {
  const [endedId, setEndedId] = useState<number>()
  const lastId = last?.id

  useEffect(() => {
    if (lastId === undefined) {
      return
    }
    const ending = setTimeout(() => setEndedId(lastId), durationMillis)
    return () => clearTimeout(ending)
  }, [lastId, durationMillis])

  return last && last.id !== endedId ? last : undefined
}

export function usePlayingShowMoment(
  matches: (moment: ShowMoment) => boolean,
  durationMillis: number,
) {
  return usePlaying(useShowMomentKeptAcrossViews(matches), durationMillis)
}
