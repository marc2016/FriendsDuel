import type { MatchView, RoomView, RoundView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED } from '@/test/rooms'

/** A room in the middle of a round without a round type of its own. */
export function roomInRound(
  round: Partial<RoundView> = {},
  match: Partial<MatchView> = {},
): RoomView {
  return {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'ROUND',
    serverTime: 0,
    maxPlayers: 12,
    watched: false,
    directors: [],
    look: 'pixel',
    order: 'FIXED' as const,
    preview: 'SHOWN' as const,
    advance: 'AUTOMATIC' as const,
    choice: ADMIN_CHOOSES,
    ratings: NOT_RATED,
    rating: null,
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
