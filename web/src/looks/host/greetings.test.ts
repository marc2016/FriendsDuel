import { describe, expect, it } from 'vitest'
import { GREETING_SENTENCES, greetingSentence } from './greetings'

describe('the greeting sentences of the show host', () => {
  it('are as many as the server picks from, each naming the guest and the team', () => {
    expect(GREETING_SENTENCES).toHaveLength(12)
    for (const sentence of GREETING_SENTENCES) {
      expect(sentence).toContain('{name}')
      expect(sentence).toContain('{team}')
    }
  })

  it('name the guest and the team, a different sentence for every number the server picks', () => {
    const sentences = GREETING_SENTENCES.map((_, number) => greetingSentence(number, 'Anna', 'Rot'))

    expect(greetingSentence(0, 'Anna', 'Rot')).toBe(
      'Applaus für Anna aus Team Rot! Schön, dass du da bist.',
    )
    expect(new Set(sentences).size).toBe(12)
    for (const sentence of sentences) {
      expect(sentence).not.toMatch(/[{}]/)
    }
  })

  it('take nicknames and team names literally, even with dollar signs', () => {
    expect(greetingSentence(3, "$&$'", '$1')).toBe("Bühne frei für $&$' aus Team $1!")
  })
})
