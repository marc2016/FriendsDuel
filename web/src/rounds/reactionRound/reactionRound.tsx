import type { ReactionRoundEffectUnion, ReactionRoundSettings, Team } from '@/generated/messages'
import { ExampleClip } from '@/rounds/reactionRound/ExampleClip'
import { ReactionRoundPhoneView } from '@/rounds/reactionRound/ReactionRoundPhoneView'
import { ReactionRoundSettingsFields } from '@/rounds/reactionRound/ReactionRoundSettingsFields'
import { ReactionRoundSpectatorView } from '@/rounds/reactionRound/ReactionRoundSpectatorView'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'

const TEAMS: Team[] = ['RED', 'BLUE']

export function summary({ heats, points }: ReactionRoundSettings) {
  const count = heats === 1 ? '1 Durchgang' : `${heats} Durchgänge`
  return `${count} · ${points === 1 ? '1 Punkt' : `${points} Punkte`}`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const scored = effect as ReactionRoundEffectUnion
  if (scored.type !== 'scored') {
    return []
  }
  return [
    ...TEAMS.filter((team) => !scored.winningTeams.includes(team)).map((team): AvatarCue => ({
      mood: 'sad',
      team,
    })),
    ...scored.falseStarts.map((player): AvatarCue => ({ mood: 'shocked', player })),
  ]
}

function applauds(effect: RoundEffect) {
  const shown = effect as ReactionRoundEffectUnion
  return shown.type === 'scored' && shown.winningTeams.length > 0
}

export const reactionRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as ReactionRoundSettings),
  SettingsFields: ReactionRoundSettingsFields,
  PhoneView: ReactionRoundPhoneView,
  SpectatorView: ReactionRoundSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  ownBuzzer: true,
}
