import type { InterventionControls } from '@/components/AdminBar'
import type { SettingsControls } from '@/components/settings/RoomSettingsMenu'
import type { Avatar, RoomView } from '@/generated/messages'

export const ANY_AVATAR: Avatar = {
  build: 'MEDIUM',
  skin: 'TAN',
  hair: 'SHORT',
  hairColour: 'BROWN',
  top: 'TEE',
  topColour: 'TEAL',
  extras: [],
}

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
  }
}

export function ignoredSettingsControls(): SettingsControls {
  return {
    onSetMaxPlayers: vi.fn(),
    onSetShowAdvance: vi.fn(),
    onSetRoomLook: vi.fn(),
    onCloseRoom: vi.fn(),
    onAddPlaylistEntry: vi.fn(),
    onRemovePlaylistEntry: vi.fn(),
    onMovePlaylistEntry: vi.fn(),
    onSetMultiplier: vi.fn(),
    onSetPlaylistEntrySettings: vi.fn(),
    onSetEveningOrder: vi.fn(),
    onSetEveningPreview: vi.fn(),
    onAddBot: vi.fn(),
    onRemovePlayer: vi.fn(),
    onMovePlayer: vi.fn(),
    onHandOverAdmin: vi.fn(),
    onCorrectScore: vi.fn(),
  }
}
