import type { ReactNode } from 'react'
import type { PictureWhispersShownStep } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { PAPER, strokesOf } from '@/rounds/drawingGuess/strokes'
import { captionOf } from '@/rounds/pictureWhispers/chainTexts'

// A longer sentence gets smaller letters, so that 80 characters also fit a card of five steps.
function sentenceSize({ length }: string, roomy: boolean) {
  if (length <= 30) return roomy ? 'text-[max(6cqmin,1rem)]' : 'text-[max(5cqmin,1rem)]'
  if (length <= 55) return roomy ? 'text-[max(5.2cqmin,1rem)]' : 'text-[max(4.2cqmin,1rem)]'
  return roomy ? 'text-[max(4.6cqmin,1rem)]' : 'text-[max(3.6cqmin,1rem)]'
}

type StepCardProps = {
  step: PictureWhispersShownStep
  number: number
  /** What the vote means for the step. */
  mark: ReactNode
  /** With two rows or fewer the letters are larger, and the name stands above a drawing. */
  roomy: boolean
}

/** Who made a step of a chain and the sentence or the drawing, on the large wall. */
export function StepCard({ step, number, mark, roomy }: StepCardProps) {
  const heading = (
    <>
      <p className={cn('leading-tight wrap-anywhere', TEAM_COLOURS[step.team].name)}>
        {captionOf(step, number)}
      </p>
      {mark}
    </>
  )
  if (step.strokes) {
    return (
      <div
        className={cn('flex h-full text-round-line', roomy && 'flex-col')}
        style={{ backgroundColor: PAPER }}
      >
        <div
          className={cn(
            'm-[1cqmin] max-w-2/5 self-start bg-ink px-[1cqmin]',
            roomy && 'flex max-w-full items-center gap-[2cqmin]',
          )}
        >
          {heading}
        </div>
        {/* As large as both the width and the height of the rest allow. */}
        <div className="[container-type:size] flex min-h-0 min-w-0 flex-1 items-center justify-center">
          <div className="w-[min(100cqw,100cqh*4/3)]">
            <DrawingBoard strokes={strokesOf(step.strokes)} penScale={1.8} className="border-0" />
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex h-full flex-col p-[1.4cqmin] text-center text-round-line">
      <div className="flex flex-wrap items-center justify-center gap-x-[2cqmin]">{heading}</div>
      <p
        className={cn(
          'm-auto leading-tight wrap-anywhere text-foreground',
          sentenceSize(step.sentence ?? '', roomy),
        )}
      >
        {step.sentence}
      </p>
    </div>
  )
}
