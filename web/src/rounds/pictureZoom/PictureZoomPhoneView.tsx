import type { PictureZoomView } from '@/generated/messages'
import { useOnTelevision } from '@/lib/television'
import { cn } from '@/lib/utils'
import { InBar } from '@/components/InBar'
import { useDrawnByGodot } from '@/looks/stage3d/stage3dContext'
import { Attribution } from '@/rounds/pictureZoom/Attribution'
import {
  OVER_NOTICE,
  pictureName,
  roundScores,
  showsPicture,
  SOURCE_NOTE,
  TEAM_NAMES,
  UNAVAILABLE_NOTICE,
} from '@/rounds/pictureZoom/names'
import { PhaseBadge } from '@/rounds/pictureZoom/PhaseBadge'
import { WrongAnswers } from '@/rounds/pictureZoom/WrongAnswers'
import { ZoomImage } from '@/rounds/pictureZoom/ZoomImage'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function PictureZoomPhoneView({ content }: PhoneViewProps) {
  const view = content as PictureZoomView
  const onTelevision = useOnTelevision()
  const drawnByGodot = useDrawnByGodot('pictureZoom')
  if (view.phase === 'unavailable') {
    return <p className="text-center text-xl font-bold">{UNAVAILABLE_NOTICE}</p>
  }
  if (view.phase === 'over') {
    return (
      <div className="flex flex-col items-center gap-2">
        <p className="text-center text-xl font-bold">{OVER_NOTICE}</p>
        <p className="text-lg font-semibold">{roundScores(view)}</p>
      </div>
    )
  }
  const { solution } = view
  return (
    <div className="beside-the-field flex flex-col items-center gap-2">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{pictureName(view)}</p>
        <PhaseBadge view={view} className="text-sm" />
      </div>
      {showsPicture(view) && !onTelevision && (
        <ZoomImage
          view={view}
          className={cn(
            'picture-beside h-[clamp(6rem,calc(100dvh-var(--footer-height,0px)-29rem),50vh)]',
            // The solution and the wrong answers need several lines below the picture.
            solution
              ? 'md:h-[max(10rem,calc(var(--field-room,60vh)-19rem))]'
              : 'md:h-[calc(var(--field-room,60vh)-11rem)]',
          )}
          frameClassName="panel rounded-lg"
        />
      )}
      {solution ? (
        <div className="flex flex-col items-center gap-1 text-center">
          <h2 className="text-2xl font-extrabold wrap-anywhere text-gold">{solution.answer}</h2>
          <p
            className={cn(
              'font-semibold',
              solution.team === 'RED' && 'text-team-red-soft',
              solution.team === 'BLUE' && 'text-team-blue-soft',
            )}
          >
            {solution.solvedBy && solution.team
              ? `${solution.solvedBy} lag richtig: ${solution.points} Punkte für ${TEAM_NAMES[solution.team]}`
              : 'Niemand hat das Bild erkannt.'}
          </p>
          {/* The links have to stay within reach where Godot draws the wall. */}
          {drawnByGodot ? (
            <InBar>
              <Attribution solution={solution} className="text-xs" />
            </InBar>
          ) : (
            <Attribution solution={solution} className="text-xs" />
          )}
        </div>
      ) : (
        <p className="text-2xl font-extrabold">
          {view.phase === 'countdown' ? 'Gleich geht’s los …' : `${view.pointsNow} Punkte`}
        </p>
      )}
      <WrongAnswers view={view} className="text-sm" />
      {solution && (
        <p className="text-sm font-semibold">Punkte dieser Runde: {roundScores(view)}</p>
      )}
      {!onTelevision && <p className="text-xs text-muted-foreground">{SOURCE_NOTE}</p>}
    </div>
  )
}
