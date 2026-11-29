import type { RoundView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function RoundSpectatorView({ round }: { round: RoundView }) {
  const SpectatorView = ROUND_TYPE_BLOCKS[round.roundType]?.SpectatorView
  return SpectatorView ? <SpectatorView content={round.content} /> : null
}
