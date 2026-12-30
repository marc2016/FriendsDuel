import type { ReactNode } from 'react'
import { InBar } from '@/components/InBar'
import { Button } from '@/components/ui/button'
import { Problem } from '@/components/Problem'
import type { DrawingGuessView } from '@/generated/messages'
import { playersOf, roomAboveHeads, useFiguresShown } from '@/lib/roomAboveHeads'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { fieldSize } from '@/rounds/fieldSize'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { useStrokePiecesSinceView } from '@/rounds/drawingGuess/drawingEffects'
import { DrawingPad } from '@/rounds/drawingGuess/DrawingPad'
import { GuessHistory } from '@/rounds/drawingGuess/GuessHistory'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { pointsText, resultText, roundPointsText } from '@/rounds/drawingGuess/texts'

const SHEET = fieldSize(4 / 3, 9)

const GO = 1
const SWAP = 2
const CLEAR = 3

export function DrawingGuessPhoneView({
  content,
  allowedActions,
  act,
  problem,
  teams = [],
}: PhoneViewProps) {
  const wide = useWideScreen()
  const figuresShown = useFiguresShown()
  const guessesAboveHeads = figuresShown && roomAboveHeads(playersOf(teams))
  const view = content as DrawingGuessView
  // One line on a phone, so that the sheet keeps its size while guesses come in.
  const guesses = !guessesAboveHeads && (
    <GuessHistory view={view} latest={wide ? 3 : 1} className="guesses-beside-sheet" />
  )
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
    <div className="beside-the-field flex flex-col gap-3" style={SHEET}>
      <p className="text-[0.875em] text-muted-foreground">
        Bild {view.pictureNumber} von {view.pictureCount} · {roundPointsText(view)}
      </p>
      {view.phase === 'PREPARING' && canDraw && (
        <div className="flex flex-col gap-3">
          <TermCard label="Du zeichnest" term={view.term} />
          <p className="text-[0.875em]">Keine Buchstaben oder Zahlen zeichnen!</p>
          <InBar>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => act('DRAW', { choice: GO })}>Los</Button>
              {view.canSwap && (
                <Button variant="secondary" onClick={() => act('DRAW', { choice: SWAP })}>
                  Anderer Begriff
                </Button>
              )}
            </div>
          </InBar>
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
          <SheetWithGuesses guesses={guesses}>
            <DrawingPad
              pictureNumber={view.pictureNumber}
              fromServer={fromServer}
              onPiece={(text) => act('DRAW', { text })}
              onClear={() => act('DRAW', { choice: CLEAR })}
              problem={problem}
            />
          </SheetWithGuesses>
        </>
      )}
      {view.phase === 'DRAWING' && !canDraw && (
        <>
          <p className="font-semibold">{view.drawer} zeichnet</p>
          <SheetWithGuesses guesses={guesses} watched>
            <DrawingBoard strokes={fromServer} />
          </SheetWithGuesses>
          {view.ownNearGuesses.length > 0 && (
            <p className="font-semibold text-[var(--gold)]">
              Knapp daneben! „{view.ownNearGuesses.at(-1)}“
            </p>
          )}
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
          <div data-stage-spot="field" className="studio-field" style={SHEET}>
            <DrawingBoard strokes={fromServer} />
          </div>
        </>
      )}
    </div>
  )
}

/** The sheet with the latest guesses: beside it on a large screen, below it on a phone. */
function SheetWithGuesses({
  guesses,
  watched = false,
  children,
}: {
  guesses: ReactNode
  /** In the 3D show Godot draws a sheet that is only watched; the own one stays on the page. */
  watched?: boolean
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'parts-beside-the-field flex flex-col gap-3',
        guesses && 'md:grid md:grid-cols-[minmax(0,1fr)_minmax(8rem,12rem)]',
      )}
    >
      <div data-stage-spot={watched ? 'field' : undefined} className="studio-field" style={SHEET}>
        {children}
      </div>
      {guesses}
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
