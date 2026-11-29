import type { InterventionControls } from '@/components/AdminBar'
import type { RoomView } from '@/generated/messages'

export function seenBy(room: RoomView, nickname: string): RoomView {
  return {
    ...room,
    teams: room.teams.map((team) => ({
      ...team,
      players: team.players.map((player) => ({ ...player, self: player.nickname === nickname })),
    })),
  }
}

export function ignoredInterventions(): InterventionControls {
  return {
    onPause: vi.fn(),
    onResume: vi.fn(),
    onSkipRound: vi.fn(),
    onSetScore: vi.fn(),
    onRemovePlayer: vi.fn(),
    onMovePlayer: vi.fn(),
  }
}
