import { useId } from 'react'
import { Button } from '@/components/ui/button'
import type { WordRoundView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'
import { ProblemNote } from '@/rounds/wordRound/ProblemNote'

/** „Stopp“ while writing and „Fertig“ while checking; a large screen has them in the bar. */
export function WordRoundControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const view = content as WordRoundView
  const problemId = useId()
  const mayAct = allowedActions.includes('SUGGEST')
  if (view.phase === 'writing' && view.turnCount > 0) {
    const stoppOffered =
      mayAct && view.stoppedBy === null && view.ownSheet.every((word) => word !== '')
    return (
      <>
        <Button
          type="button"
          size="lg"
          className="font-display text-[1.25em] tracking-[0.2em] uppercase"
          disabled={!stoppOffered}
          aria-describedby={problem && problemId}
          onClick={() => act('SUGGEST', { text: 'stopp' })}
        >
          Stopp
        </Button>
        <ProblemNote id={problemId} problem={problem} />
      </>
    )
  }
  return (
    mayAct && (
      <>
        <Button
          type="button"
          size="lg"
          aria-describedby={problem && problemId}
          onClick={() => act('SUGGEST', { text: 'fertig' })}
        >
          Fertig
        </Button>
        <ProblemNote id={problemId} problem={problem} />
      </>
    )
  )
}
