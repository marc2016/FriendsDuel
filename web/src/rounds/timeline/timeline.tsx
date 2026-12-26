import type { TimelineEffectUnion, TimelineSettings, TimelineView } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from '@/rounds/timeline/ExampleClip'
import { TimelinePhoneView } from '@/rounds/timeline/TimelinePhoneView'
import { TimelineSettingsFields } from '@/rounds/timeline/TimelineSettingsFields'
import { TimelineSpectatorView } from '@/rounds/timeline/TimelineSpectatorView'
import { progress, summary } from '@/rounds/timeline/timelineText'

const MISPLACED: Tone[] = [
  { type: 'square', frequency: 220, endFrequency: 150, delay: 0, duration: 0.35 },
]

/** A wrong gap shocks the team that chose it. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as TimelineEffectUnion
  return shown.type === 'misplaced' ? [{ mood: 'shocked', team: shown.team }] : []
}

function applauds(effect: RoundEffect) {
  const shown = effect as TimelineEffectUnion
  return shown.type === 'revealed' && shown.points > 0
}

export const timeline: RoundTypeBlocks = {
  summary: (settings) => summary(settings as TimelineSettings),
  SettingsFields: TimelineSettingsFields,
  PhoneView: TimelinePhoneView,
  SpectatorView: TimelineSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    progress: (content) => progress(content as TimelineView),
    ownAnswerField: () => true,
  },
  avatarCues,
  applauds,
  sounds: (effect) =>
    (effect as TimelineEffectUnion).type === 'misplaced' ? MISPLACED : undefined,
}
