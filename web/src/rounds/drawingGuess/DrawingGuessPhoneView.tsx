import { Button } from '@/components/ui/button'
import { Problem } from '@/components/Problem'
import type { DrawingGuessView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { useStrokePiecesSinceView } from '@/rounds/drawingGuess/drawingEffects'
import { DrawingPad } from '@/rounds/drawingGuess/DrawingPad'
import { GuessHistory } from '@/rounds/drawingGuess/GuessHistory'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { pointsText, resultText, roundPointsText } from '@/rounds/drawingGuess/texts'

const GO = 1
const SWAP = 2
const CLEAR = 3

export function DrawingGuessPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as DrawingGuessView
  const pieces = useStrokePiecesSinceView(view.pictureNumber)
  const fromServer = strokesOf([...view.strokes, ...pieces])
  const canDraw = allowedActions.includes('DRAW')

  if (view.pictureCount === 0) {
    return <p>Für Zeichnen &amp; Raten fehlen Begriffe im Katalog.</p>
  }
  if (view.phase === 'OVER') {
    return <p className="font-semibold">{roundPointsText(view)}</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Bild {view.pictureNumber} von {view.pictureCount} · {roundPointsText(view)}
      </p>
      {view.phase === 'PREPARING' && canDraw && (
        <div className="flex flex-col gap-3">
          <TermCard label="Du zeichnest" term={view.term} />
          <p className="text-[0.875em]">Keine Buchstaben oder Zahlen zeichnen!</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => act('DRAW', { choice: GO })}>Los</Button>
            {view.canSwap && (
              <Button variant="secondary" onClick={() => act('DRAW', { choice: SWAP })}>
                Anderer Begriff
              </Button>
            )}
          </div>
          {problem && <Problem>{problem}</Problem>}
        </div>
      )}
      {view.phase === 'PREPARING' && !canDraw && (
        <p className="panel px-3 py-2 text-center font-display text-[1.25em]">
          {view.drawer} zeichnet gleich
        </p>
      )}
      {view.phase === 'DRAWING' && canDraw && (
        <>
          <TermCard label="Du zeichnest" term={view.term} />
          <DrawingPad
            pictureNumber={view.pictureNumber}
            fromServer={fromServer}
            onPiece={(text) => act('DRAW', { text })}
            onClear={() => act('DRAW', { choice: CLEAR })}
            problem={problem}
          />
          <GuessHistory view={view} latest={4} />
        </>
      )}
      {view.phase === 'DRAWING' && !canDraw && (
        <>
          <p className="font-semibold">{view.drawer} zeichnet</p>
          <DrawingBoard strokes={fromServer} />
          {view.ownNearGuesses.length > 0 && (
            <p className="font-semibold text-[var(--gold)]">
              Knapp daneben! „{view.ownNearGuesses.at(-1)}“
            </p>
          )}
          <GuessHistory view={view} latest={5} />
          {!allowedActions.includes('ANSWER') && !view.stealing && (
            <p className="panel-quiet px-3 py-2 font-semibold">
              Stehlen ab {view.stealAtRemainingSeconds} s Restzeit
            </p>
          )}
        </>
      )}
      {view.phase === 'REVEALING' && (
        <>
          <TermCard label={resultText(view)} term={view.term} />
          {pointsText(view) && <p className="font-semibold">{pointsText(view)}</p>}
          <DrawingBoard strokes={fromServer} />
        </>
      )}
    </div>
  )
}

function TermCard({ label, term }: { label: string; term: string | null }) {
  return (
    <div className="panel-lit flex flex-col items-center gap-1 px-3 py-2 text-center">
      <span className="text-[0.875em] font-semibold">{label}</span>
      <span
        data-testid="drawing-term"
        className="font-display text-[1.75em] leading-tight wrap-anywhere"
      >
        {term}
      </span>
    </div>
  )
}
