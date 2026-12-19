import type { DrawingGuessView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { useStrokePiecesSinceView } from '@/rounds/drawingGuess/drawingEffects'
import { GuessHistory } from '@/rounds/drawingGuess/GuessHistory'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { pointsText, resultText, roundPointsText } from '@/rounds/drawingGuess/texts'

export function DrawingGuessSpectatorView({ content }: SpectatorViewProps) {
  const view = content as DrawingGuessView
  const pieces = useStrokePiecesSinceView(view.pictureNumber)
  const strokes = strokesOf([...view.strokes, ...pieces])

  if (view.pictureCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[5cqmin]">
        Für Zeichnen &amp; Raten fehlen Begriffe im Katalog.
      </p>
    )
  }
  const headline =
    view.phase === 'PREPARING'
      ? `${view.drawer} zeichnet gleich`
      : view.phase === 'DRAWING'
        ? `${view.drawer} zeichnet`
        : view.phase === 'REVEALING'
          ? view.term
          : roundPointsText(view)
  return (
    <div className="flex h-full w-full flex-col gap-[1.6cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-round-label font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Bild {Math.min(view.pictureNumber, view.pictureCount)} von {view.pictureCount} ·{' '}
        {roundPointsText(view)}
      </p>
      <h2
        key={`${view.phase}-${view.pictureNumber}`}
        className={cn(
          'panel shrink-0 px-[3cqmin] py-[1.2cqmin] text-center font-display text-[5cqmin] leading-[1.15] wrap-anywhere',
          view.phase === 'REVEALING' && 'panel-lit text-[7cqmin] motion-safe:animate-pop',
        )}
      >
        {headline}
      </h2>
      {view.phase !== 'OVER' && (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] gap-[2cqmin]">
          <div className="flex min-h-0 items-center justify-center">
            <div className="aspect-[4/3] max-h-full w-full max-w-[calc((100cqh-14cqmin)*4/3)]">
              <DrawingBoard strokes={strokes} />
            </div>
          </div>
          <div className="flex min-h-0 flex-col gap-[1.2cqmin] overflow-hidden">
            {view.phase === 'REVEALING' ? (
              <div className="panel flex flex-col gap-[1cqmin] p-[1.6cqmin] text-round-answer">
                <p className="font-display">{resultText(view)}</p>
                {pointsText(view) && <p className="text-round-tile">{pointsText(view)}</p>}
              </div>
            ) : (
              <>
                <p className="text-round-line font-semibold">
                  {view.phase === 'DRAWING' && !view.stealing
                    ? `Stehlen ab ${view.stealAtRemainingSeconds} s Restzeit`
                    : view.phase === 'DRAWING'
                      ? 'Jetzt raten alle!'
                      : 'Gleich geht es los'}
                </p>
                <GuessHistory view={view} latest={8} className="text-round-tile" />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
