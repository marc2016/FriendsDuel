import { roomInRound } from '@/test/roomInRound'
import { spotlitIn } from './atTurn'

describe('spotlitIn', () => {
  it('puts the players at turn in a running round into the spotlight', () => {
    expect(spotlitIn(roomInRound({ atTurn: ['Anna', 'Cleo'] }))).toEqual(['Anna', 'Cleo'])
  })

  it('puts no single player into the spotlight while everyone is at turn', () => {
    expect(spotlitIn(roomInRound({ atTurn: ['Anna', 'Ben'], everyoneAtTurn: true }))).toEqual([])
  })

  it('puts no one into the spotlight while the game is paused', () => {
    const paused = {
      since: 0,
      missingTeams: [],
      forMissingTeam: false,
      intro: false,
      reading: false,
      standings: false,
      introEndsAt: null,
      greetingStartsAt: null,
      greetings: [],
      endsAt: null,
    }

    expect(spotlitIn(roomInRound({}, { pause: paused }))).toEqual([])
  })

  it.each(['ROUND_BREAK', 'RESULT'] as const)(
    'puts no one into the spotlight in phase %s',
    (phase) => {
      expect(spotlitIn({ ...roomInRound(), phase })).toEqual([])
    },
  )
})
