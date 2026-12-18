import { pointsOfBothTeams } from './teamPoints'

describe('the points of both teams', () => {
  it('names Rot before Blau and gives a team without points 0', () => {
    expect(pointsOfBothTeams({ BLUE: 23 })).toBe('Rot 0 · Blau 23')
  })
})
