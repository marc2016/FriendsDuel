import { useLatestShowMoment } from '@/connection/showMoments'
import type { PictureWhispersEffectUnion, PictureWhispersShownStep } from '@/generated/messages'
import type { RoundEffect } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'

/** What the television plays: a short tone per step, a rising one for the steps with most votes. */
export function sounds(effect: RoundEffect): Tone[] | undefined {
  const shown = effect as PictureWhispersEffectUnion
  if (shown.type === 'stepShown') {
    return [{ type: 'square', frequency: 587, delay: 0, duration: 0.15 }]
  }
  return shown.winners.length > 0
    ? [
        { type: 'triangle', frequency: 659, delay: 0, duration: 0.2 },
        { type: 'triangle', frequency: 988, delay: 0.15, duration: 0.5 },
      ]
    : undefined
}

/** Whether a step has just appeared or just got the most votes. */
export function usePops(step: PictureWhispersShownStep, number: number) {
  const latest = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.roundType === 'pictureWhispers',
  )
  if (latest?.moment.type !== 'roundEffect') {
    return false
  }
  const effect = latest.moment.effect as PictureWhispersEffectUnion
  return effect.type === 'stepShown' ? effect.step === number : effect.winners.includes(step.player)
}
