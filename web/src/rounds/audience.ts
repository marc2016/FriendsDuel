import type { ShowMoment } from '@/connection/showMoments'
import { celebrationDelay } from '@/looks/trophy/handover'
import { ROUND_TYPE_BLOCKS, type RoundEffect, type RoundTypeBlocks } from '@/rounds/roundTypes'

/** From the weakest to the strongest. */
const REACTIONS = ['ooh', 'applause', 'cheer', 'finale'] as const

/**
 * What the audience of the studio does: a short "Oooh" for a mistake, applause for points, a longer
 * cheer at the end of a round and the longest for the winners of the evening.
 */
export type AudienceReaction = (typeof REACTIONS)[number]

export const AUDIENCE_SECONDS: Record<AudienceReaction, number> = {
  ooh: 2,
  applause: 3.5,
  cheer: 6,
  finale: 12,
}

// Without a word from the round type, the audience feels with whoever is shocked, and with both
// teams when neither made it.
function feelsSorry({ avatarCues }: RoundTypeBlocks, effect: RoundEffect) {
  const cues = avatarCues?.(effect) ?? []
  return (
    cues.some(({ mood }) => mood === 'shocked') ||
    (['RED', 'BLUE'] as const).every((team) => cues.some((cue) => cue.team === team))
  )
}

export function audienceReactionTo(moment: ShowMoment): AudienceReaction | undefined {
  switch (moment.type) {
    case 'eveningFinished':
      return 'finale'
    case 'scoreChanged':
      return 'cheer'
    case 'roundEffect': {
      const blocks = ROUND_TYPE_BLOCKS[moment.roundType]
      if (!blocks) return undefined
      if (blocks.applauds?.(moment.effect)) return 'applause'
      return (blocks.oohs?.(moment.effect) ?? feelsSorry(blocks, moment.effect)) ? 'ooh' : undefined
    }
    default:
      return undefined
  }
}

type NumberedReaction = {
  id: number
  reaction: AudienceReaction
  /** So long the audience stays quiet first: the winners are cheered once they have the trophy. */
  delayMillis: number
}

/** The strongest reaction to moments that came together, with the number of its moment. */
export function strongestReaction(moments: { id: number; moment: ShowMoment }[]) {
  return moments
    .flatMap(({ id, moment }) => {
      const reaction = audienceReactionTo(moment)
      const delayMillis = moment.type === 'eveningFinished' ? celebrationDelay(moment) : 0
      return reaction ? [{ id, reaction, delayMillis }] : []
    })
    .reduce<NumberedReaction | undefined>(
      (strongest, next) =>
        strongest && REACTIONS.indexOf(strongest.reaction) > REACTIONS.indexOf(next.reaction)
          ? strongest
          : next,
      undefined,
    )
}
