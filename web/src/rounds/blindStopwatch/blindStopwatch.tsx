import type { BlindStopwatchEffectUnion, BlindStopwatchSettings, Team } from '@/generated/messages'
import { BlindStopwatchPhoneView } from '@/rounds/blindStopwatch/BlindStopwatchPhoneView'
import { BlindStopwatchSettingsFields } from '@/rounds/blindStopwatch/BlindStopwatchSettingsFields'
import { BlindStopwatchSpectatorView } from '@/rounds/blindStopwatch/BlindStopwatchSpectatorView'
import { summary } from '@/rounds/blindStopwatch/blindStopwatchText'
import { ExampleClip } from '@/rounds/blindStopwatch/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'

const TEAMS: Team[] = ['RED', 'BLUE']

/** At the reveal the figures of a team without points are sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const revealed = effect as BlindStopwatchEffectUnion
  if (revealed.type !== 'revealed') {
    return []
  }
  return TEAMS.filter((team) => !revealed.winningTeams.includes(team)).map((team) => ({
    mood: 'sad',
    team,
  }))
}

function applauds(effect: RoundEffect) {
  const shown = effect as BlindStopwatchEffectUnion
  return shown.type === 'revealed' && shown.winningTeams.length > 0
}

export const blindStopwatch: RoundTypeBlocks = {
  summary: (settings) => summary(settings as BlindStopwatchSettings),
  SettingsFields: BlindStopwatchSettingsFields,
  PhoneView: BlindStopwatchPhoneView,
  SpectatorView: BlindStopwatchSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  ownBuzzer: true,
}
