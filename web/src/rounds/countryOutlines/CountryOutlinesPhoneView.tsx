import type { CSSProperties } from 'react'
import type { CountryOutlinesView } from '@/generated/messages'
import { useOnTelevision } from '@/lib/television'
import { useVisibleHeight } from '@/lib/useVisibleHeight'
import { CountryMap } from '@/rounds/countryOutlines/CountryMap'
import { OutlineBoard } from '@/rounds/countryOutlines/CountryOutlinesSpectatorView'
import { FlagPicture } from '@/rounds/countryOutlines/FlagPicture'
import {
  ALL_GUESSED,
  NOTHING_TO_GUESS,
  ownLine,
  pointsText,
  progressOf,
  roundScores,
  solversText,
  stepsOf,
  wordsOf,
} from '@/rounds/countryOutlines/texts'
import { OnTheWall } from '@/rounds/OnTheWall'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function CountryOutlinesPhoneView({ content, teams }: PhoneViewProps) {
  const view = content as CountryOutlinesView
  const self = teams?.flatMap(({ players }) => players).find((player) => player.self)?.nickname
  const note = view.phase === 'GUESSING' ? ownLine(view, self) : undefined
  return (
    <OnTheWall rest={0}>
      {(size) =>
        size === 'large' ? (
          <OutlineBoard view={view} note={note} />
        ) : (
          <PhoneBoard view={view} note={note} />
        )
      }
    </OnTheWall>
  )
}

function PhoneBoard({ view, note }: { view: CountryOutlinesView; note?: string }) {
  const height = useVisibleHeight()
  const onTelevision = useOnTelevision()
  if (view.phase === 'OVER') {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-xl font-bold">{view.count === 0 ? NOTHING_TO_GUESS : ALL_GUESSED}</p>
        <p className="text-lg font-semibold">{roundScores(view)}</p>
      </div>
    )
  }
  const { solution } = view
  return (
    <div
      className="beside-the-field flex flex-col items-center gap-1 text-center leading-tight"
      style={{ '--visible-height': `${height}px` } as CSSProperties}
    >
      <p className="text-sm text-muted-foreground">
        {progressOf(view)}
        {view.phase === 'GUESSING' &&
          !solution &&
          ` · ${stepsOf(view)[view.hints].name}: ${pointsText(view.worth)}`}
      </p>
      {!onTelevision && (
        <CountryMap
          view={view}
          className="picture-beside h-[clamp(6rem,calc(var(--visible-height)-var(--footer-height,0px)-26rem),70vw)]"
          labelClassName="text-lg"
        />
      )}
      {solution && (
        <div className="flex items-center gap-3 text-left">
          {solution.flag && <FlagPicture flag={solution.flag} className="h-12" />}
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-none wrap-anywhere text-gold">
              {solution.name}
            </h2>
            <p className="text-sm">
              {wordsOf(view).place}: {solution.place}
            </p>
          </div>
        </div>
      )}
      {view.phase === 'REVEALED' && <p className="text-sm">{solution?.fact}</p>}
      <p className="flex min-h-10 items-center text-base font-semibold wrap-anywhere">
        {note ?? solversText(view)}
      </p>
    </div>
  )
}
