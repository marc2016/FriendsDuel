import { placeOnAxis } from '@/rounds/estimationDuel/numberLineLayout'

const WIDEST_FIGURE = 0.13
/** The room the mark of the right number takes between the figures. */
const ANSWER_WIDTH = 0.03

type LineLayout = {
  /** Where the right number stands on the line, from 0 to 1. */
  answerAt: number
  /** Where each estimate stands, in the order given. */
  places: number[]
  /** How wide each figure may be, as a share of the line. */
  width: number
}

/**
 * Places the figures on the line where they estimated, and moves them apart just as far as none
 * hides another one or the mark of the right number. Their order always stays the one of the numbers.
 */
export function spreadOnLine(answer: number, estimates: number[]): LineLayout {
  const width = Math.min(WIDEST_FIGURE, (1 - ANSWER_WIDTH) / Math.max(1, estimates.length))
  const marks = [
    ...estimates.map((value, index) => ({ value, index, size: width })),
    { value: answer, index: -1, size: ANSWER_WIDTH },
  ]
  const spread = placeOnAxis(marks, ({ value }) => value).map(({ item, at }) => ({ ...item, at }))
  let free = 0
  for (const mark of spread) {
    mark.at = Math.max(mark.at, free + mark.size / 2)
    free = mark.at + mark.size / 2
  }
  free = 1
  for (const mark of [...spread].reverse()) {
    mark.at = Math.min(mark.at, free - mark.size / 2)
    free = mark.at - mark.size / 2
  }
  const at = new Map(spread.map((mark) => [mark.index, mark.at]))
  return { answerAt: at.get(-1)!, places: estimates.map((_, index) => at.get(index)!), width }
}
