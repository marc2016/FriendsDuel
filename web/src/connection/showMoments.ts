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

/** Whether the moment belongs to the course of the evening, not to the type of the round. */
export function isMomentOfTheShow(moment: ShowMoment) {
  return moment.type !== 'roundEffect'
}

export type NumberedShowMoment = { id: number; moment: ShowMoment }

export const ShowMomentsContext = createContext<NumberedShowMoment[]>([])

export function useLatestShowMoment(matches: (moment: ShowMoment) => boolean) {
  return useContext(ShowMomentsContext)
    .filter(({ moment }) => matches(moment))
    .at(-1)
}

// All matching show moments since the last view, oldest first. Unlike animations they also count
// on devices that turned animations off: a round type uses them for content that the view only
// catches up with later, such as the strokes of a drawing between two views.
export function useShowMomentsSinceView(matches: (moment: ShowMoment) => boolean) {
  return useContext(ShowMomentsContext).filter(({ moment }) => matches(moment))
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
