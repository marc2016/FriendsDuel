import type { SnowballFightEffectUnion, SnowballFightSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { SnowballFightPhoneView } from './SnowballFightPhoneView'
import { SnowballFightSettingsFields } from './SnowballFightSettingsFields'
import { SnowballFightSpectatorView } from './SnowballFightSpectatorView'
import { summary } from './snowballFightText'

/** A large ball takes one's breath away. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as SnowballFightEffectUnion
  return shown.type === 'bigHit' ? [{ mood: 'shocked', player: shown.target }] : []
}

function tones(type: OscillatorType, frequencies: number[], duration: number): Tone[] {
  return frequencies.map((frequency, index) => ({
    type,
    frequency,
    delay: index * duration,
    duration,
  }))
}

export function sounds(effect: RoundEffect): Tone[] | undefined {
  switch ((effect as SnowballFightEffectUnion).type) {
    case 'bigHit':
      return tones('triangle', [340, 220, 120], 0.08)
    case 'giantCaught':
      return tones('triangle', [660, 880, 1100, 1320], 0.06)
    case 'wallFell':
      return tones('sawtooth', [180, 130, 90], 0.09)
    default:
      return undefined
  }
}

function applauds(effect: RoundEffect) {
  return (effect as SnowballFightEffectUnion).type === 'giantCaught'
}

export const snowballFight: RoundTypeBlocks = {
  summary: (settings) => summary(settings as SnowballFightSettings),
  SettingsFields: SnowballFightSettingsFields,
  PhoneView: SnowballFightPhoneView,
  SpectatorView: SnowballFightSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  sounds,
}
