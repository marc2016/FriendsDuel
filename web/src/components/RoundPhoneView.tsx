import type { RoundView, TeamView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, signalOnDevice, type Act } from '@/rounds/roundTypes'

// A finished round allows nobody an action any more.
const actAfterTheRound: Act = () => {}

export function RoundPhoneView({
  round,
  act = actAfterTheRound,
  problem,
  serverClockOffset = 0,
  teams,
}: {
  round: RoundView
  act?: Act
  problem?: string
  serverClockOffset?: number
  teams?: TeamView[]
}) {
  const PhoneView = ROUND_TYPE_BLOCKS[round.roundType]?.PhoneView
  return PhoneView ? (
    <PhoneView
      content={round.content}
      allowedActions={round.allowedActions}
      act={act}
      problem={problem}
      signalAt={signalOnDevice(round, serverClockOffset)}
      teams={teams}
    />
  ) : null
}
