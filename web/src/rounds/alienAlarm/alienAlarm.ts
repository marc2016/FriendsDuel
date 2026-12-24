import type { AlienAlarmEffectUnion, AlienAlarmSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { AlienAlarmPhoneView } from './AlienAlarmPhoneView'
import { AlienAlarmSettingsFields } from './AlienAlarmSettingsFields'
import { AlienAlarmSpectatorView } from './AlienAlarmSpectatorView'
import { summary } from './alienAlarmText'
import { ExampleClip } from './ExampleClip'

/** The defenders are shocked when the station has lost a quarter of its energy. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as AlienAlarmEffectUnion
  return shown.type === 'shockWave' ? [{ mood: 'shocked', team: shown.defenders }] : []
}

function tones(type: OscillatorType, frequencies: number[], duration: number): Tone[] {
  return frequencies.map((frequency, index) => ({
    type,
    frequency,
    delay: index * duration,
    duration,
  }))
}

/** A dull hit on the station and a rising sweep for the shock wave. */
export function sounds(effect: RoundEffect): Tone[] | undefined {
  switch ((effect as AlienAlarmEffectUnion).type) {
    case 'stationHit':
      return tones('square', [140, 90], 0.08)
    case 'shockWave':
      return tones('sawtooth', [180, 260, 380, 560, 820], 0.07)
    case 'powerUsed':
      return tones('triangle', [520, 390, 660], 0.05)
    default:
      return undefined
  }
}

export const alienAlarm: RoundTypeBlocks = {
  summary: (settings) => summary(settings as AlienAlarmSettings),
  SettingsFields: AlienAlarmSettingsFields,
  PhoneView: AlienAlarmPhoneView,
  SpectatorView: AlienAlarmSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  sounds,
}
