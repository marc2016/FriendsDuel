import { InBar } from '@/components/InBar'
import type { PictureWhispersTask } from '@/generated/messages'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { fieldSize } from '@/rounds/fieldSize'
import { ChainLine } from '@/rounds/pictureWhispers/ChainLine'
import { DescriptionField } from '@/rounds/pictureWhispers/DescriptionField'

const SHEET = fieldSize(4 / 3, 9)

type DescribeTaskProps = {
  task: PictureWhispersTask
  you?: string
  onDraft: (text: string) => void
  onDone: (text: string) => void
  problem?: string
}

/** The picture of the step before and the field to describe it. */
export function DescribeTask({ task, you, onDraft, onDone, problem }: DescribeTaskProps) {
  return (
    <div className="beside-the-field flex flex-col gap-2" style={SHEET}>
      <div data-stage-spot="field" className="studio-field" style={SHEET}>
        <DrawingBoard strokes={strokesOf(task.strokes ?? [])} />
      </div>
      <ChainLine task={task} />
      <InBar>
        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center">
          <div className="text-center md:text-left">
            <p className="text-xl font-bold">
              {you ? `${you}, was siehst du hier?` : 'Was siehst du hier?'}
            </p>
            <p className="text-muted-foreground">Beschreib das Bild in einem Satz.</p>
          </div>
          <DescriptionField
            draft={task.ownText}
            onDraft={onDraft}
            onDone={onDone}
            problem={problem}
          />
        </div>
      </InBar>
    </div>
  )
}
