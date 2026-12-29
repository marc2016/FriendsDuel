import { useCallback } from 'react'
import type { PixelRaceView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { TRACK_NAMES, lapsLeftText, lapsText } from './pixelRaceText'
import { RaceField } from './RaceField'
import { RaceResults } from './RaceResults'
import { useHeadline } from './useHeadline'
import { useRaceWatch, useWatched } from './useRaceWatch'

/** The TV shows the whole track, and the places at the end. */
export function PixelRaceSpectatorView({ content, signalAt }: SpectatorViewProps) {
  const view = content as PixelRaceView
  const watch = useRaceWatch(view)
  const headline = useHeadline(watch, view)
  const lap = useWatched(useCallback(() => watch.lap(), [watch]))
  const racing = view.phase === 'racing'

  return (
    <div className="flex h-full w-full flex-col gap-[1cqmin] p-[1.5cqmin]">
      <div className="flex items-baseline justify-between gap-[2cqmin] text-round-line">
        <p data-stage-text className="shrink-0">
          {racing ? lapsLeftText(lap, view.laps) : lapsText(view.laps)}
        </p>
        <h2
          data-stage-text
          aria-live={racing ? 'off' : 'polite'}
          className="min-w-0 truncate font-display text-gold"
        >
          {headline}
        </h2>
        <p data-stage-text className="shrink-0">
          {TRACK_NAMES[view.track]}
        </p>
      </div>
      {view.phase === 'ready' || racing ? (
        <RaceField
          watch={watch}
          signalAt={signalAt}
          driving={racing}
          className="min-h-0 w-full flex-1"
        />
      ) : (
        <RaceResults view={view} large />
      )}
    </div>
  )
}
