import type { RoundView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, type Act } from '@/rounds/roundTypes'

// A finished round allows nobody an action any more.
const actAfterTheRound: Act = () => {}

export function RoundPhoneView({
  round,
  act = actAfterTheRound,
  problem,
}: {
  round: RoundView
  act?: Act
  problem?: string
}) {
  const PhoneView = ROUND_TYPE_BLOCKS[round.roundType]?.PhoneView
  return PhoneView ? (
    <PhoneView
      content={round.content}
      allowedActions={round.allowedActions}
      act={act}
      problem={problem}
    />
  ) : null
}
