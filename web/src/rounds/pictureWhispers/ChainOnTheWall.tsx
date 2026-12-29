import type { PictureWhispersChain } from '@/generated/messages'
import { StepArrow } from '@/rounds/pictureWhispers/StepArrow'
import { StepCard } from '@/rounds/pictureWhispers/StepCard'
import { StepFrame } from '@/rounds/pictureWhispers/StepFrame'
import { VoteMark } from '@/rounds/pictureWhispers/VoteMark'

// The steps go round in a zigzag, so that each one stands beside or below the one before.
const PLACES = [
  { card: 'col-start-1 row-start-1' },
  { card: 'col-start-2 row-start-1', arrow: <StepArrow direction="right" /> },
  { card: 'col-start-2 row-start-2', arrow: <StepArrow direction="down" className="left-1/2" /> },
  { card: 'col-start-1 row-start-2', arrow: <StepArrow direction="left" /> },
  { card: 'col-start-1 row-start-3', arrow: <StepArrow direction="down" className="left-1/5" /> },
]

/**
 * The last step stands in the middle if it has its row for itself. Its arrow then stands towards the
 * side of the step before, so that it lies below that card.
 */
function placeOf(number: number, stepCount: number) {
  const place = PLACES[number - 1]
  if (number < stepCount || number % 2 === 0) {
    return place
  }
  return {
    card: 'col-span-2 mx-auto w-1/2',
    arrow: number === 3 ? <StepArrow direction="down" className="left-4/5" /> : place.arrow,
  }
}

type ChainOnTheWallProps = {
  chain: PictureWhispersChain
  onVote?: (number: number) => void
}

/** A chain as large as the wall allows, up to five steps at once. */
export function ChainOnTheWall({ chain, onVote }: ChainOnTheWallProps) {
  const rows = Math.ceil(chain.stepCount / 2)
  return (
    <ol
      aria-label={`Kette von ${chain.owner}`}
      data-stage-spot="field"
      className="grid min-h-0 flex-1 grid-cols-2 gap-[4cqmin]"
      style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
    >
      {chain.steps.map((step, index) => {
        const number = index + 1
        const { card, arrow } = placeOf(number, chain.stepCount)
        return (
          <StepFrame key={number} chain={chain} step={step} number={number} className={card}>
            {arrow}
            <StepCard
              step={step}
              number={number}
              roomy={rows < 3}
              mark={<VoteMark chain={chain} step={step} number={number} onVote={onVote} />}
            />
          </StepFrame>
        )
      })}
    </ol>
  )
}
