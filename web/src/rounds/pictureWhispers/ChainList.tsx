import { useEffect, useRef } from 'react'
import type { PictureWhispersChain } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { DrawingBoard } from '@/rounds/drawingGuess/DrawingBoard'
import { strokesOf } from '@/rounds/drawingGuess/strokes'
import { captionOf } from '@/rounds/pictureWhispers/chainTexts'
import { StepFrame } from '@/rounds/pictureWhispers/StepFrame'
import { VoteMark } from '@/rounds/pictureWhispers/VoteMark'

type ChainListProps = {
  chain: PictureWhispersChain
  /** Whether its steps still appear, one after the other. */
  growing: boolean
  onVote?: (number: number) => void
}

/** A chain on a phone, one step below the other. */
export function ChainList({ chain, growing, onVote }: ChainListProps) {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (growing) {
      list.current?.lastElementChild?.scrollIntoView({ block: 'center' })
    } else {
      list.current?.scrollIntoView()
    }
  }, [growing, chain.number, chain.steps.length])

  return (
    <ol
      ref={list}
      aria-label={`Kette von ${chain.owner}`}
      className="flex scroll-mt-20 flex-col gap-2"
    >
      {chain.steps.map((step, index) => {
        const number = index + 1
        const name = (
          <p className={cn('leading-tight wrap-anywhere', TEAM_COLOURS[step.team].name)}>
            {captionOf(step, number)}
          </p>
        )
        const mark = <VoteMark chain={chain} step={step} number={number} onVote={onVote} />
        return (
          <StepFrame key={number} chain={chain} step={step} number={number}>
            {step.strokes ? (
              <div className="flex">
                <div className="flex w-1/3 flex-col items-start gap-2 p-2">
                  {name}
                  {mark}
                </div>
                <div className="w-2/3">
                  <DrawingBoard strokes={strokesOf(step.strokes)} className="border-0" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1 p-2">
                <div className="flex items-center justify-between gap-2">
                  {name}
                  {mark}
                </div>
                <p className="text-center text-xl leading-tight wrap-anywhere">{step.sentence}</p>
              </div>
            )}
          </StepFrame>
        )
      })}
    </ol>
  )
}
