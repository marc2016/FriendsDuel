import { OwnAnswer } from '@/components/OwnWallTexts'
import type { PictureWhispersTask } from '@/generated/messages'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { fieldSize } from '@/rounds/fieldSize'
import { ChainLine } from '@/rounds/pictureWhispers/ChainLine'
import { WaitingForOthers } from '@/rounds/pictureWhispers/WaitingForOthers'

const SHEET = fieldSize(4 / 3, 6)

/** What the player has passed on, until the others are done as well. */
export function FinishedTask({ task }: { task: PictureWhispersTask }) {
  return (
    <div className="beside-the-field flex flex-col gap-2" style={SHEET}>
      {task.strokes ? (
        <OwnAnswer label="Deine Beschreibung">{task.ownText}</OwnAnswer>
      ) : (
        <div data-stage-spot="field" className="studio-field" style={SHEET}>
          <DrawingBoard strokes={strokesOf(task.ownStrokes)} />
        </div>
      )}
      <ChainLine task={task} />
      <WaitingForOthers />
    </div>
  )
}
