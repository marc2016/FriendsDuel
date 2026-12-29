import { useCallback, useEffect, useRef } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import type { PixelRaceView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { fieldSize } from '@/rounds/fieldSize'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { lapsLeftText } from './pixelRaceText'
import type { RaceWatch } from './race/RaceWatch'
import { RaceField } from './RaceField'
import { RaceResults } from './RaceResults'
import { SteeringControls } from './SteeringControls'
import { useHeadline } from './useHeadline'
import { useRaceWatch, useWatched } from './useRaceWatch'

/**
 * The own view of a player: a phone shows the part around the own car, a larger screen the whole
 * track, so that both are enough without a TV.
 */
export function PixelRacePhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt,
}: PhoneViewProps) {
  const view = content as PixelRaceView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback((command: string) => actNow.current('SUGGEST', { text: command }), [])
  const mayAct = allowedActions.includes('SUGGEST')
  const watch = useRaceWatch(view, mayAct, send)
  const headline = useHeadline(watch, view)
  const wide = useWideScreen()
  const finished = useWatched(useCallback(() => watch.mine()?.finished ?? false, [watch]))
  const racing = view.phase === 'racing'
  const drives = view.me !== null
  const close = drives && !wide && !finished
  const ratio = close ? 6 / 5 : 4 / 3

  if (view.phase === 'result' || view.phase === 'over') {
    return (
      <div className="flex flex-col gap-2">
        <p
          aria-live="polite"
          data-stage-text
          className="text-center font-display text-2xl text-gold"
        >
          {headline}
        </p>
        <RaceResults view={view} />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {racing && drives ? (
        <OwnRace watch={watch} laps={view.laps} />
      ) : (
        <p data-stage-text className="text-center font-display text-2xl text-gold">
          {headline}
        </p>
      )}
      <div className="studio-field" style={{ aspectRatio: ratio, ...fieldSize(ratio, 5) }}>
        <RaceField
          watch={watch}
          signalAt={signalAt}
          driving={racing}
          close={close}
          className="h-full w-full"
        />
      </div>
      {problem && <Problem>{problem}</Problem>}
      {drives && !finished && (
        <InBar>
          <SteeringControls watch={watch} enabled={mayAct && racing} />
        </InBar>
      )}
    </div>
  )
}

/** The own place and lap, or what is going wrong. */
function OwnRace({ watch, laps }: { watch: RaceWatch; laps: number }) {
  const place = useWatched(useCallback(() => watch.mine()?.place ?? 0, [watch]))
  const lap = useWatched(
    useCallback(() => {
      const mine = watch.mine()
      return mine ? watch.lapOf(mine) : 1
    }, [watch]),
  )
  const finished = useWatched(useCallback(() => watch.mine()?.finished ?? false, [watch]))
  const backwards = useWatched(useCallback(() => watch.goesBackwards(), [watch]))
  const someoneFinished = useWatched(useCallback(() => watch.someoneFinished(), [watch]))

  if (finished) {
    return (
      <p aria-live="polite" data-stage-text className="text-center font-display text-2xl text-gold">
        Im Ziel! Platz {place}
      </p>
    )
  }
  return (
    <p className="flex justify-between gap-3 font-display text-2xl">
      <span data-stage-text className="text-gold">
        Platz {place}
      </span>
      <span data-stage-text className={backwards ? 'text-team-red' : undefined}>
        {backwards
          ? 'Falsche Richtung!'
          : someoneFinished
            ? 'Schnell ins Ziel!'
            : lapsLeftText(lap, laps)}
      </span>
    </p>
  )
}
