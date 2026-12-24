import type { ReactNode } from 'react'
import { OwnQuestion } from '@/components/OwnWallTexts'
import type { WhoAmIPlayerView, WhoAmITurn, WhoAmIVote } from '@/generated/messages'
import { questionText } from '@/rounds/whoAmI/entryText'
import { VOTE_NAMES } from '@/rounds/whoAmI/votes'

type VoteProps = {
  turn: WhoAmITurn
  asking: WhoAmIPlayerView
  ownVote: WhoAmIVote | null
  /** The buttons of a phone; a large screen has them in the bar. */
  children?: ReactNode
}

export function Vote({ turn, asking, ownVote, children }: VoteProps) {
  return (
    <section aria-label="Abstimmung" className="flex flex-col gap-3 text-center">
      <OwnQuestion revealed={false}>{questionText(turn)}</OwnQuestion>
      {asking.term !== null && (
        <p className="text-lg text-gold wrap-anywhere">
          Begriff von {asking.nickname}: {asking.term}
        </p>
      )}
      {ownVote && <p className="font-semibold">Deine Stimme: {VOTE_NAMES[ownVote]}</p>}
      {children}
    </section>
  )
}
