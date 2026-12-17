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
})
