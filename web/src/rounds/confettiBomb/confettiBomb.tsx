import type { ConfettiBombEffectUnion, ConfettiBombSettings } from '@/generated/messages'
import { ConfettiBombPhoneView } from '@/rounds/confettiBomb/ConfettiBombPhoneView'
import { ConfettiBombSettingsFields } from '@/rounds/confettiBomb/ConfettiBombSettingsFields'
import { ConfettiBombSpectatorView } from '@/rounds/confettiBomb/ConfettiBombSpectatorView'
import { ExampleClip } from '@/rounds/confettiBomb/ExampleClip'
import { summary } from '@/rounds/confettiBomb/confettiBombText'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'

/** A fault shocks the player at the bomb, the bang everybody. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as ConfettiBombEffectUnion
  switch (shown.type) {
    case 'faultMade':
      return [{ mood: 'shocked', player: shown.player }]
    case 'bombWentOff':
      return [
        { mood: 'shocked', team: 'RED' },
        { mood: 'shocked', team: 'BLUE' },
      ]
    default:
      return []
  }
}

export function sounds(effect: RoundEffect): Tone[] | undefined {
  switch ((effect as ConfettiBombEffectUnion).type) {
    case 'faultMade':
      return [{ type: 'sawtooth', frequency: 140, delay: 0, duration: 0.4 }]
    case 'moduleSolved':
      return [
        { type: 'square', frequency: 784, delay: 0, duration: 0.12 },
        { type: 'square', frequency: 1047, delay: 0.12, duration: 0.25 },
      ]
    case 'bombDefused':
      return [523, 659, 784, 1047].map((frequency, note) => ({
        type: 'triangle',
        frequency,
        delay: note * 0.14,
        duration: note === 3 ? 0.9 : 0.2,
      }))
    case 'bombWentOff':
      return [
        { type: 'square', frequency: 300, endFrequency: 1400, delay: 0, duration: 0.3 },
        { type: 'triangle', frequency: 90, delay: 0.3, duration: 0.5 },
        { type: 'sine', frequency: 1568, delay: 0.45, duration: 0.3 },
        { type: 'sine', frequency: 2093, delay: 0.6, duration: 0.5 },
      ]
    default:
      return undefined
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as ConfettiBombEffectUnion
  return shown.type === 'bombDefused'
}

export const confettiBomb: RoundTypeBlocks = {
  summary: (settings) => summary(settings as ConfettiBombSettings),
  SettingsFields: ConfettiBombSettingsFields,
  PhoneView: ConfettiBombPhoneView,
  SpectatorView: ConfettiBombSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  sounds,
}
