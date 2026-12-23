import { describe, expect, it } from 'vitest'
import { ANNOUNCEMENT_SENTENCES, announcementSentence } from './announcements'

describe('the announcement sentences of the show host', () => {
  it('name the game, the same sentence on every screen for the same round', () => {
    for (let number = 1; number <= ANNOUNCEMENT_SENTENCES.length * 2; number++) {
      const sentence = announcementSentence(number, 'Schätzduell')
      expect(sentence).toContain('Schätzduell')
      expect(sentence).not.toMatch(/[{}]/)
      expect(announcementSentence(number, 'Schätzduell')).toBe(sentence)
    }
  })

  it('change from one round to the next', () => {
    expect(announcementSentence(1, 'Schätzduell')).not.toBe(announcementSentence(2, 'Schätzduell'))
  })

  it('take the name of the game literally, even with dollar signs', () => {
    expect(announcementSentence(1, '$&')).toContain('$&')
  })
})
