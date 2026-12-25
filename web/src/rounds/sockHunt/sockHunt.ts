import type { SockHuntEffectUnion, SockHuntSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { SockHuntPhoneView } from './SockHuntPhoneView'
import { SockHuntSettingsFields } from './SockHuntSettingsFields'
import { SockHuntSpectatorView } from './SockHuntSpectatorView'
import { summary } from './sockHuntText'

/** Whoever wakes the cat is as shocked as the cat. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as SockHuntEffectUnion
  return shown.type === 'catWoken' ? [{ mood: 'shocked', player: shown.nickname }] : []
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
  switch ((effect as SockHuntEffectUnion).type) {
    case 'pairCaught':
      return tones('triangle', [520, 660, 880], 0.07)
    case 'goldCaught':
      return tones('triangle', [660, 880, 1100, 1320], 0.06)
    case 'catWoken':
      return tones('sawtooth', [500, 720, 560, 380], 0.09)
    default:
      return undefined
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as SockHuntEffectUnion
  return shown.type === 'goldCaught'
}

export const sockHunt: RoundTypeBlocks = {
  summary: (settings) => summary(settings as SockHuntSettings),
  SettingsFields: SockHuntSettingsFields,
  PhoneView: SockHuntPhoneView,
  SpectatorView: SockHuntSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  sounds,
}
