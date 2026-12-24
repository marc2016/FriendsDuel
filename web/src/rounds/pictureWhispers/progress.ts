import type { PictureWhispersView } from '@/generated/messages'

/** How far the chains have gone round, while they do. */
export function progress({ phase, passNumber, passCount }: PictureWhispersView) {
  return phase === 'PASSING' ? `Durchgang ${passNumber} von ${passCount}` : undefined
}
