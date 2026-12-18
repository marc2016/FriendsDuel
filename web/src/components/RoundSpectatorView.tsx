import type { RoundView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, signalOnDevice } from '@/rounds/roundTypes'

export function RoundSpectatorView({
  round,
  serverClockOffset = 0,
}: {
  round: RoundView
  serverClockOffset?: number
}) {
  const SpectatorView = ROUND_TYPE_BLOCKS[round.roundType]?.SpectatorView
  return SpectatorView ? (
    <SpectatorView content={round.content} signalAt={signalOnDevice(round, serverClockOffset)} />
  ) : null
}
