import { useCallback } from 'react'
import type { PixelRaceView } from '@/generated/messages'
import { leadersText } from './pixelRaceText'
import type { RaceWatch } from './race/RaceWatch'
import { useWatched } from './useRaceWatch'

const NAMED = 3

/** Who leads, or who has won. */
export function useHeadline(watch: RaceWatch, view: PixelRaceView) {
  const names = useWatched(
    useCallback(
      () =>
        watch
          .ranking()
          .slice(0, NAMED)
          .map(({ number }) => watch.drivers().find((driver) => driver.number === number)?.nickname)
          .join('\n'),
      [watch],
    ),
  ).split('\n')
  const someoneFinished = useWatched(useCallback(() => watch.someoneFinished(), [watch]))

  switch (view.phase) {
    case 'ready':
      return 'Gleich geht es los!'
    case 'racing':
      return someoneFinished ? `${names[0]} ist im Ziel!` : leadersText(names)
    default:
      return `${names[0]} gewinnt das Rennen!`
  }
}
