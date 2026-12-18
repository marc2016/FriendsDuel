import type { WhoAmIReveal } from '@/generated/messages'
import { roundPointsText } from './roundPointsText'

const reveal = (teamPoints: WhoAmIReveal['teamPoints']) => ({ teamPoints }) as WhoAmIReveal

describe('roundPointsText', () => {
  it('names the points of the round for both teams', () => {
    expect(roundPointsText(reveal({ RED: 30, BLUE: 10 }))).toBe(
      'Punkte der Runde: Rot 30 · Blau 10',
    )
  })

  it('counts a team without points as 0', () => {
    expect(roundPointsText(reveal({}))).toBe('Punkte der Runde: Rot 0 · Blau 0')
  })
})
