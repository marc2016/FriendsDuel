import type { MajorityGameEffectUnion } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { majorityGame } from './majorityGame'

describe('majorityGame', () => {
  it('is registered among the round types under its id', () => {
    expect(ROUND_TYPE_BLOCKS.majorityGame).toBe(majorityGame)
  })

  it('offers an answer field with the placeholder "Deine Antwort" for at most 40 characters', () => {
    expect(majorityGame.answerField).toEqual({ placeholder: 'Deine Antwort', maxLength: 40 })
  })

  it('describes an entry with the standard settings as 5 questions from all packs, 30 s and 12 points', () => {
    expect(
      majorityGame.summary({ questions: 5, pack: null, secondsToAnswer: 30, points: 12 }),
    ).toBe('5 Fragen · alle Pakete · 30 s · 12 Punkte')
  })

  describe('avatarCues', () => {
    const cuesFor = (effect: MajorityGameEffectUnion) => majorityGame.avatarCues?.(effect)

    it('makes the figures of a team sad that got no points in the question', () => {
      expect(
        cuesFor({ type: 'revealed', majority: ['Zzzz Eins'], points: { RED: 12, BLUE: 0 } }),
      ).toEqual([{ mood: 'sad', team: 'BLUE' }])
    })

    it('leaves the faces alone while both teams scored and for answering and merging', () => {
      expect(
        cuesFor({ type: 'revealed', majority: ['Milch'], points: { RED: 8, BLUE: 6 } }),
      ).toEqual([])
      expect(cuesFor({ type: 'answered', player: 'Anna' })).toEqual([])
      expect(cuesFor({ type: 'merged', absorbed: 'Wauwau', into: 'Hund' })).toEqual([])
    })
  })
})
