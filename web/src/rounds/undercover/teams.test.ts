import { pointsOfBothTeams } from './teams'
import { pointsOfBothTeams as majorityPoints } from '@/rounds/majorityGame/teamNames'

describe('points of both teams', () => {
  it('names red first and blue second', () => {
    expect(pointsOfBothTeams({ BLUE: 30, RED: 10 })).toBe('Rot 10 · Blau 30')
    expect(majorityPoints({ BLUE: 30, RED: 10 })).toBe('Rot 10 · Blau 30')
  })

  it('counts a team without points as 0', () => {
    expect(pointsOfBothTeams({ BLUE: 5 })).toBe('Rot 0 · Blau 5')
    expect(majorityPoints({})).toBe('Rot 0 · Blau 0')
  })
})
