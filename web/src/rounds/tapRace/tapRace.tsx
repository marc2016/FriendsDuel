import type { TapRaceEffectUnion, TapRaceSettings, Team } from '@/generated/messages'
import { ExampleClip } from '@/rounds/tapRace/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { TapRacePhoneView } from '@/rounds/tapRace/TapRacePhoneView'
import { TapRaceSettingsFields } from '@/rounds/tapRace/TapRaceSettingsFields'
import { TapRaceSpectatorView } from '@/rounds/tapRace/TapRaceSpectatorView'
import { summary } from '@/rounds/tapRace/tapRaceText'

const TEAMS: Team[] = ['RED', 'BLUE']

/** The figures of a team without the win look sad at the final result. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const over = effect as TapRaceEffectUnion
  if (over.type !== 'raceOver') {
    return []
  }
  return TEAMS.filter((team) => !over.winners.includes(team)).map((team) => ({ mood: 'sad', team }))
}

function applauds(effect: RoundEffect) {
  const shown = effect as TapRaceEffectUnion
  return (shown.type === 'heatOver' || shown.type === 'raceOver') && shown.winners.length > 0
}

export const tapRace: RoundTypeBlocks = {
  summary: (settings) => summary(settings as TapRaceSettings),
  SettingsFields: TapRaceSettingsFields,
  PhoneView: TapRacePhoneView,
  SpectatorView: TapRaceSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
}
