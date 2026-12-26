import type { ShowMoment } from '@/connection/showMoments'
import type { RoundEffectOccurred } from '@/generated/messages'
import { audienceReactionTo, strongestReaction } from './audience'

function effectOf(roundType: string, effect: Record<string, unknown>): ShowMoment {
  return { type: 'roundEffect', roundType, effect } as unknown as RoundEffectOccurred
}

const estimated = (winners: string[]) =>
  effectOf('estimationDuel', { type: 'revealed', winners, bullseyes: [], points: {} })

describe('audienceReactionTo', () => {
  it('applauds points in a question', () => {
    expect(audienceReactionTo(estimated(['RED']))).toBe('applause')
    expect(
      audienceReactionTo(
        effectOf('majorityGame', { type: 'revealed', points: { RED: 0, BLUE: 5 } }),
      ),
    ).toBe('applause')
    expect(
      audienceReactionTo(effectOf('musicQuiz', { type: 'solved', player: 'Anna', team: 'RED' })),
    ).toBe('applause')
  })

  it('says "Oooh" to a wrong answer and to a question nobody got', () => {
    expect(
      audienceReactionTo(effectOf('surveyBoard', { type: 'struck', team: 'RED', count: 1 })),
    ).toBe('ooh')
    expect(
      audienceReactionTo(effectOf('musicQuiz', { type: 'wrongAnswer', player: 'A', team: 'RED' })),
    ).toBe('ooh')
    expect(audienceReactionTo(estimated([]))).toBe('ooh')
  })

  it('sits still while a question runs', () => {
    expect(
      audienceReactionTo(effectOf('estimationDuel', { type: 'estimated', player: 'Anna' })),
    ).toBeUndefined()
    expect(
      audienceReactionTo(effectOf('wordRound', { type: 'stopped', player: 'Anna' })),
    ).toBeUndefined()
    expect(audienceReactionTo({ type: 'roundStarted', number: 1, count: 2 })).toBeUndefined()
    expect(audienceReactionTo(effectOf('unknown', { type: 'solved' }))).toBeUndefined()
  })

  it('cheers longer at the end of a round and longest for the winners of the evening', () => {
    expect(audienceReactionTo({ type: 'scoreChanged', team: 'RED', points: 10 })).toBe('cheer')
    expect(audienceReactionTo({ type: 'eveningFinished', winner: 'RED' })).toBe('finale')
  })
})

describe('strongestReaction', () => {
  it('is the strongest of what came together, whatever came last', () => {
    expect(
      strongestReaction([
        { id: 1, moment: { type: 'eveningFinished', winner: 'RED' } },
        { id: 2, moment: { type: 'scoreChanged', team: 'RED', points: 10 } },
        { id: 3, moment: effectOf('surveyBoard', { type: 'struck', team: 'RED', count: 1 }) },
      ]),
    ).toEqual({ id: 1, reaction: 'finale', delayMillis: 3_000 })
  })

  it('is nothing without a moment to react to', () => {
    expect(strongestReaction([])).toBeUndefined()
  })
})
