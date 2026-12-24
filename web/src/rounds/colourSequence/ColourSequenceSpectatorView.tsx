import type { ColourSequenceView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { PadGrid } from '@/rounds/colourSequence/PadGrid'
import { PlayersStillIn } from '@/rounds/colourSequence/PlayersStillIn'
import { ResultLine } from '@/rounds/colourSequence/ResultLine'
import { RULE, lengthLine, watchLine } from '@/rounds/colourSequence/colourSequenceText'

export function ColourSequenceSpectatorView({ content }: SpectatorViewProps) {
  const view = content as ColourSequenceView
  const result = view.phase === 'result' || view.phase === 'over'
  return (
    <div className="relative grid h-full w-full grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <section
        aria-label="Folge"
        className="panel flex min-h-0 flex-col items-center gap-[1.5cqmin] p-[2cqmin]"
      >
        <p className="font-display text-round-line">Folge · {lengthLine(view.length)}</p>
        <p className="text-round-line text-gold" aria-live="polite">
          {view.phase === 'watching'
            ? watchLine(view.step, view.length)
            : view.phase === 'repeating'
              ? 'Jetzt nachtippen'
              : view.phase === 'between'
                ? 'Gleich kommt eine Farbe dazu'
                : '\u00a0'}
        </p>
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <div className="aspect-square h-full max-w-full">
            <PadGrid lit={view.phase === 'watching' ? view.lit : null} size="large" />
          </div>
        </div>
      </section>
      <div className="flex min-h-0 flex-col gap-[2cqmin]">
        <PlayersStillIn players={view.players} large />
        <p className="panel p-[1.5cqmin] text-round-detail">{RULE}</p>
      </div>
      {result && (
        <div className="absolute inset-x-[25%] top-[35%]">
          <ResultLine winners={view.winners} large />
        </div>
      )}
    </div>
  )
}
