import { Button } from '@/components/ui/button'
import type { PictureWhispersChain, PictureWhispersShownStep } from '@/generated/messages'
import { votesText } from '@/rounds/pictureWhispers/chainTexts'

type VoteMarkProps = {
  chain: PictureWhispersChain
  step: PictureWhispersShownStep
  number: number
  /** Only while the player of this device may still vote. */
  onVote?: (number: number) => void
}

/** What the vote means for a step: the button to vote for it, whose step it is, or its votes. */
export function VoteMark({ chain, step, number, onVote }: VoteMarkProps) {
  if (step.votes !== null) {
    return step.votes > 0 ? <p className="shrink-0 text-gold">{votesText(step.votes)}</p> : null
  }
  if (number === chain.ownVote) {
    return <p className="shrink-0 text-gold">Deine Wahl</p>
  }
  if (!onVote || number === 1) {
    return null
  }
  if (number === chain.ownStep) {
    return <p className="shrink-0 text-muted-foreground">Dein Schritt</p>
  }
  return (
    <Button
      size="sm"
      aria-label={`Schritt ${number} von ${step.player} wählen`}
      // The whole card takes the click.
      className="text-base after:absolute after:inset-0"
      onClick={() => onVote(number)}
    >
      Wählen
    </Button>
  )
}
