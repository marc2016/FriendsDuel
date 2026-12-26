import type { MuseumNightEffectUnion, MuseumNightSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { MuseumNightPhoneView } from './MuseumNightPhoneView'
import { MuseumNightSettingsFields } from './MuseumNightSettingsFields'
import { MuseumNightSpectatorView } from './MuseumNightSpectatorView'
import { summary } from './museumNightText'

/** Who is caught is shocked. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as MuseumNightEffectUnion
  return shown.type === 'sneakerCaught' ? [{ mood: 'shocked', player: shown.player }] : []
}

function notes(type: OscillatorType, frequencies: number[], duration: number): Tone[] {
  return frequencies.map((frequency, index) => ({
    type,
    frequency,
    delay: index * duration,
    duration,
  }))
}

/** A siren, two low tones for somebody caught, a small fanfare and a hum that dies away. */
export function sounds(effect: RoundEffect): Tone[] | undefined {
  switch ((effect as MuseumNightEffectUnion).type) {
    case 'alarmRaised':
      return notes('square', [880, 660, 880, 660], 0.11)
    case 'sneakerCaught':
      return notes('square', [330, 220], 0.16)
    case 'picturesOut':
      return notes('triangle', [523, 659, 784], 0.1)
    case 'powerCut':
      return notes('sawtooth', [220, 165, 110, 70], 0.12)
    default:
      return undefined
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as MuseumNightEffectUnion
  return shown.type === 'picturesOut'
}

export const museumNight: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MuseumNightSettings),
  SettingsFields: MuseumNightSettingsFields,
  PhoneView: MuseumNightPhoneView,
  SpectatorView: MuseumNightSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  sounds,
}
