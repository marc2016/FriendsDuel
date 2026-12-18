import type { PictureZoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { Attribution } from '@/rounds/pictureZoom/Attribution'
import {
  OVER_NOTICE,
  pictureName,
  roundScores,
  SOURCE_NOTE,
  TEAM_NAMES,
  UNAVAILABLE_NOTICE,
} from '@/rounds/pictureZoom/names'
import { PhaseBadge } from '@/rounds/pictureZoom/PhaseBadge'
import { usePictureZoomMoment } from '@/rounds/pictureZoom/pictureZoomEffects'
import { WrongAnswers } from '@/rounds/pictureZoom/WrongAnswers'
import { ZoomImage } from '@/rounds/pictureZoom/ZoomImage'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { GoldCounter } from '@/rounds/show/GoldCounter'

function Result({ view }: { view: PictureZoomView }) {
  const resolved = usePictureZoomMoment('solved', 'unsolved')
  const { solution } = view
  if (!solution) {
    return view.phase === 'countdown' ? (
      <p className="text-center font-display text-round-answer tracking-wide uppercase">
        Gleich geht’s los …
      </p>
    ) : (
      <div className="flex flex-col items-center">
        <p className="sr-only">{view.pointsNow} Punkte</p>
        <GoldCounter
          label="Punkte"
          value={view.pointsNow}
          testId="points-count"
          large
          className="min-w-[30cqmin]"
        />
      </div>
    )
  }
  return (
    <div
      key={resolved?.id ?? 'still'}
      className={cn(
        'flex flex-col items-center gap-[1.4cqmin] text-center',
        resolved && 'motion-safe:animate-pop',
      )}
    >
      <h2 className="line-clamp-2 font-display text-[7cqmin] leading-[1.1] tracking-wide wrap-anywhere text-gold [text-shadow:var(--show-number-glow)]">
        {solution.answer}
      </h2>
      <p
        className={cn(
          'text-round-line font-semibold',
          solution.team === 'RED' && 'text-team-red-soft',
          solution.team === 'BLUE' && 'text-team-blue-soft',
          !solution.team && 'text-muted-foreground italic',
        )}
      >
        {solution.solvedBy && solution.team
          ? `${solution.solvedBy} lag richtig: ${solution.points} Punkte für ${TEAM_NAMES[solution.team]}`
          : 'Niemand hat das Bild erkannt.'}
      </p>
      <Attribution solution={solution} className="text-round-caption" />
    </div>
  )
}

export function PictureZoomSpectatorView({ content }: SpectatorViewProps) {
  const view = content as PictureZoomView
  return (
    <div className="relative flex h-full w-full flex-col gap-[1.6cqmin] overflow-hidden p-[2cqmin] [container-type:size]">
      {view.phase === 'unavailable' && (
        <p className="m-auto text-center font-display text-[4cqw] tracking-wide uppercase">
          {UNAVAILABLE_NOTICE}
        </p>
      )}
      {view.phase === 'over' && (
        <div className="m-auto flex flex-col items-center gap-[2cqh] text-center">
          <p className="font-display text-[5cqw] tracking-wide text-gold uppercase">
            {OVER_NOTICE}
          </p>
          <p className="text-[4cqw]">{roundScores(view)}</p>
        </div>
      )}
      {view.phase !== 'unavailable' && view.phase !== 'over' && (
        <div className="flex min-h-0 flex-1 gap-[3cqmin]">
          <ZoomImage
            view={view}
            className="h-full max-w-[62cqw] shrink-0 basis-[62cqw]"
            frameClassName="panel rounded-[1.6cqmin] shadow-glow"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-[2.4cqmin] rounded-[2cqmin] bg-ink/80 p-[2cqmin]">
            <div className="flex flex-wrap items-center justify-between gap-[2cqmin]">
              <p className="min-w-0 text-round-label font-semibold tracking-[0.2em] wrap-anywhere text-muted-foreground uppercase">
                {pictureName(view)}
              </p>
              <PhaseBadge view={view} />
            </div>
            <div className="flex min-h-0 flex-1 flex-col justify-center gap-[2.4cqmin]">
              <Result view={view} />
              <WrongAnswers view={view} className="text-round-note" />
            </div>
            <div className="flex flex-wrap items-baseline justify-end gap-x-[1cqmin] text-right text-round-caption wrap-anywhere text-muted-foreground">
              <span>Punkte dieser Runde:</span>
              <p>{roundScores(view)}</p>
            </div>
          </div>
        </div>
      )}
      <footer className="flex shrink-0 justify-center">
        <p className="text-round-source text-muted-foreground">{SOURCE_NOTE}</p>
      </footer>
    </div>
  )
}
