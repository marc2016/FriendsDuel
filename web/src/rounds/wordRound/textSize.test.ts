import { describe, expect, it } from 'vitest'
import { likelyAnswersShownFor } from '@/rounds/wordRound/textSize'

describe('likelyAnswersShownFor', () => {
  it('shows all answers that fit together', () => {
    expect(likelyAnswersShownFor(4, ['Bremen', 'Bochum', 'Bonn'])).toEqual([
      'Bremen',
      'Bochum',
      'Bonn',
    ])
  })

  it('leaves out an answer that is too long beside the others', () => {
    expect(
      likelyAnswersShownFor(4, [
        'Dirty Dancing',
        'Drei Haselnüsse für Aschenbrödel',
        'Dschungelbuch',
      ]),
    ).toEqual(['Dirty Dancing', 'Dschungelbuch'])
  })

  it('shows one short answer when many players share the table', () => {
    expect(
      likelyAnswersShownFor(10, ['Und täglich grüßt das Murmeltier', 'Unglaublichen', 'Up']),
    ).toEqual(['Unglaublichen'])
  })
})
