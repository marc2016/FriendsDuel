import type { TeamScoreView } from '@/generated/messages'
import { farewellSentence, platformHeights, standingsSentence, trophySentence } from './standings'

const scores = (red: number, blue: number): TeamScoreView[] => [
  { team: 'RED', name: 'Rot', points: red },
  { team: 'BLUE', name: 'Blau', points: blue },
]

describe('the host on the standings', () => {
  it.each([
    [50, 30, 'Rot zieht davon!'],
    [30, 50, 'Blau zieht davon!'],
    [50, 40, 'Rot liegt vorn, Blau ist dicht dran!'],
    [20, 20, 'Gleichstand! Alles ist offen.'],
    [0, 0, 'Gleichstand! Alles ist offen.'],
    [0, -10, 'Rot zieht davon!'],
  ])('says for %i to %i: %s', (red, blue, sentence) => {
    expect(standingsSentence(scores(red, blue))).toBe(sentence)
  })

  it('names the team the trophy is for', () => {
    expect(trophySentence('Blau')).toBe('Der Pokal für Blau!')
  })

  it('congratulates the winner, or both teams on a tie', () => {
    expect(farewellSentence('Rot')).toBe('Glückwunsch, Rot!')
    expect(farewellSentence(undefined)).toBe('Zwei Sieger! Was für ein Abend.')
  })
})

describe('platformHeights', () => {
  it('stands the leading team at the top and the other as high as its share of the points', () => {
    expect(platformHeights(scores(50, 30))).toEqual({ RED: 1, BLUE: 0.6 })
  })

  it('leaves a team without points or below zero on the floor', () => {
    expect(platformHeights(scores(0, -10))).toEqual({ RED: 0, BLUE: 0 })
  })
})
