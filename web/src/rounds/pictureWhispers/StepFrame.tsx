import type { ReactNode } from 'react'
import type { PictureWhispersChain, PictureWhispersShownStep } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { mostVotes } from '@/rounds/pictureWhispers/chainTexts'
import { usePops } from '@/rounds/pictureWhispers/whisperEffects'

const EDGES = { RED: 'border-team-red-soft', BLUE: 'border-team-blue-soft' }

type StepFrameProps = {
  chain: PictureWhispersChain
  step: PictureWhispersShownStep
  number: number
  className?: string
  children: ReactNode
}

/** The frame of a step in the colour of its player's team, golden around one with the most votes. */
export function StepFrame({ chain, step, number, className, children }: StepFrameProps) {
  const pops = usePops(step, number)
  const winner = step.votes !== null && step.votes > 0 && step.votes === mostVotes(chain)
  return (
    <li
      data-team={step.team}
      data-winner={winner || undefined}
      className={cn(
        'relative border-4 bg-(--panel)',
        EDGES[step.team],
        winner && 'outline-4 outline-gold',
        pops && 'motion-safe:animate-pop',
        className,
      )}
    >
      {children}
    </li>
  )
}
