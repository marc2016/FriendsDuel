import type { RoundView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function RoundPhoneView({ round }: { round: RoundView }) {
  const PhoneView = ROUND_TYPE_BLOCKS[round.roundType]?.PhoneView
  return PhoneView ? <PhoneView content={round.content} /> : null
}
