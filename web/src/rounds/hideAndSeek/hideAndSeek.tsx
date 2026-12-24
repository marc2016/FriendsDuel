import type { HideAndSeekEffectUnion, HideAndSeekSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { HideAndSeekPhoneView } from './HideAndSeekPhoneView'
import { HideAndSeekSettingsFields } from './HideAndSeekSettingsFields'
import { HideAndSeekSpectatorView } from './HideAndSeekSpectatorView'
import { summary } from './hideAndSeekText'

/** Who is found is shocked, who is wrong with "Erwischt!" is sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as HideAndSeekEffectUnion
  if (shown.type === 'hiderCaught') {
    return [{ mood: 'shocked', player: shown.player }]
  }
  return shown.type === 'nobodyCaught' ? [{ mood: 'sad', player: shown.by }] : []
}

function notes(type: OscillatorType, frequencies: number[], duration: number): Tone[] {
  return frequencies.map((frequency, index) => ({
    type,
    frequency,
    delay: index * duration,
    duration,
  }))
}

/** A giggle, a small fanfare for a find and two low tones for a miss. */
export function sounds(effect: RoundEffect): Tone[] | undefined {
  switch ((effect as HideAndSeekEffectUnion).type) {
    case 'giggled':
      return notes('triangle', [988, 1175, 988, 1175], 0.09)
    case 'hiderCaught':
      return notes('square', [523, 659, 784], 0.12)
    case 'nobodyCaught':
      return notes('square', [220, 165], 0.18)
    default:
      return undefined
  }
}

export const hideAndSeek: RoundTypeBlocks = {
  summary: (settings) => summary(settings as HideAndSeekSettings),
  SettingsFields: HideAndSeekSettingsFields,
  PhoneView: HideAndSeekPhoneView,
  SpectatorView: HideAndSeekSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  sounds,
}
