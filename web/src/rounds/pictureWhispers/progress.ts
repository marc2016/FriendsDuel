import type { PictureWhispersView } from '@/generated/messages'
import { chainNumber } from '@/rounds/pictureWhispers/chainTexts'

/** How far the chains have gone round, or which of them is on show. */
export function progress({ phase, passNumber, passCount, chain }: PictureWhispersView) {
  if (chain) {
    return chainNumber(chain)
  }
  return phase === 'PASSING' ? `Durchgang ${passNumber} von ${passCount}` : undefined
}
