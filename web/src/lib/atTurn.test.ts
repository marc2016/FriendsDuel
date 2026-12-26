import { ADMIN_CHOOSES } from '@/test/rooms'
import type { MatchView, RoomView, RoundView } from '@/generated/messages'
import { spotlitIn } from './atTurn'

function roomInRound(round: Partial<RoundView> = {}, match: Partial<MatchView> = {}): RoomView {
  return {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'ROUND',
    serverTime: 0,
    maxPlayers: 12,
    watched: false,
    look: 'pixel',
    order: 'FIXED' as const,
    preview: 'SHOWN' as const,
    advance: 'AUTOMATIC' as const,
    choice: ADMIN_CHOOSES,
    vote: null,
    playlist: [],
    roundTypes: [],
    teams: [],
    match: {
      scores: [],
      round: {
        number: 1,
        count: 1,
        multiplier: 1,
        roundType: 'testRound',
        timeLimitStart: null,
        deadline: null,
        signalAt: null,
        atTurn: ['Anna'],
        everyoneAtTurn: false,
        allowedActions: [],
        content: {},
        ...round,
      },
      winner: null,
      upcoming: null,
      accepted: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
      wheel: [],
      lead: null,
      ...match,
    },
  }
}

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
