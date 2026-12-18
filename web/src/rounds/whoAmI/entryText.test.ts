import type { WhoAmIEntry } from '@/generated/messages'
import { entryText } from './entryText'

const question: WhoAmIEntry = {
  kind: 'TYPED_QUESTION',
  text: 'Bin ich jung?',
  answer: 'YES',
  counts: { yes: 3, no: 0, dontKnow: 0 },
  correct: null,
}

describe('entryText', () => {
  it('names a majority for „Weiß nicht“ with its votes', () => {
    expect(
      entryText({ ...question, answer: 'DONT_KNOW', counts: { yes: 1, no: 0, dontKnow: 2 } }),
    ).toBe('Bin ich jung? – Weiß nicht (2)')
  })

  it('names an unclear answer with the votes for each answer', () => {
    expect(
      entryText({ ...question, answer: 'UNCLEAR', counts: { yes: 1, no: 1, dontKnow: 1 } }),
    ).toBe('Bin ich jung? – unklar (Ja 1 · Nein 1 · Weiß nicht 1)')
  })

  it('says „Zeit abgelaufen“ for a turn without a question', () => {
    expect(
      entryText({ kind: 'TIME_UP', text: null, answer: null, counts: null, correct: null }),
    ).toBe('Zeit abgelaufen')
  })

  it('names a wrong guess „Tipp: <Tipp> – falsch“', () => {
    expect(
      entryText({
        kind: 'GUESS',
        text: 'Olaf Scholz',
        answer: 'NO',
        counts: { yes: 0, no: 3, dontKnow: 0 },
        correct: false,
      }),
    ).toBe('Tipp: Olaf Scholz – falsch')
  })

  it('names a right guess „Tipp: <Tipp> – richtig“', () => {
    expect(
      entryText({ kind: 'GUESS', text: 'merkel', answer: null, counts: null, correct: true }),
    ).toBe('Tipp: merkel – richtig')
  })

  it('names a question whose vote was discarded „ohne Antwort“', () => {
    expect(entryText({ ...question, answer: null, counts: null })).toBe(
      'Bin ich jung? – ohne Antwort',
    )
  })

  it('names a guess whose vote was discarded „ohne Antwort“', () => {
    expect(
      entryText({ kind: 'GUESS', text: 'Mutti', answer: null, counts: null, correct: null }),
    ).toBe('Tipp: Mutti – ohne Antwort')
  })
})
