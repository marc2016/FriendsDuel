import { InBar } from '@/components/InBar'
import { Button } from '@/components/ui/button'
import type { PictureWhispersTask } from '@/generated/messages'
import { usePhoneSideways, useWideScreen } from '@/lib/useWideScreen'
import { DrawingPad } from '@/rounds/drawingGuess/DrawingPad'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { fieldSize } from '@/rounds/fieldSize'
import { ChainLine } from '@/rounds/pictureWhispers/ChainLine'

const SHEET = fieldSize(4 / 3, 9)
// Up to twelve players draw at the same time, and nobody watches them.
const SEND_EVERY_MILLIS = 300

type DrawTaskProps = {
  task: PictureWhispersTask
  passNumber: number
  you?: string
  onDraw: (text: string) => void
  problem?: string
}

/** The sentence of the step before and the sheet to draw it on. */
export function DrawTask({ task, passNumber, you, onDraw, problem }: DrawTaskProps) {
  const wide = useWideScreen()
  const sideways = usePhoneSideways()
  const prompt = (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-muted-foreground">{you ? `${you}, zeichne:` : 'Zeichne:'}</p>
      <p className="font-display text-2xl leading-tight wrap-anywhere text-gold md:text-3xl">
        {task.sentence}
      </p>
      <p className="text-muted-foreground">Keine Buchstaben, keine Zahlen!</p>
    </div>
  )
  return (
    <div className="beside-the-field flex flex-col gap-2" style={SHEET}>
      {wide || sideways ? prompt : <InBar>{prompt}</InBar>}
      <div className="studio-field" style={SHEET}>
        <DrawingPad
          pictureNumber={passNumber}
          fromServer={strokesOf(task.ownStrokes)}
          onPiece={onDraw}
          onUndo={() => onDraw('undo')}
          problem={problem}
          sendEveryMillis={SEND_EVERY_MILLIS}
        >
          <Button size="lg" className="flex-1 md:flex-none" onClick={() => onDraw('done')}>
            Fertig
          </Button>
        </DrawingPad>
      </div>
      <ChainLine task={task} />
    </div>
  )
}
