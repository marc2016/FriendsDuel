import type { PixelRaceEffectUnion, PixelRaceSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { PixelRacePhoneView } from './PixelRacePhoneView'
import { PixelRaceSettingsFields } from './PixelRaceSettingsFields'
import { PixelRaceSpectatorView } from './PixelRaceSpectatorView'
import { summary } from './pixelRaceText'

/** Whoever drives into a trap is shocked. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as PixelRaceEffectUnion
  return shown.type === 'carHit' && !shown.shielded
    ? [{ mood: 'shocked', player: shown.nickname }]
    : []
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
  const shown = effect as PixelRaceEffectUnion
  switch (shown.type) {
    case 'raceStarted':
      return tones('square', [880], 0.5)
    case 'carHit':
      return shown.shielded
        ? tones('triangle', [900, 1300], 0.05)
        : tones('sawtooth', [620, 480, 360, 260], 0.07)
    case 'extraUsed':
      return shown.extra === 'TURBO'
        ? tones('sawtooth', [160, 240, 360, 520], 0.05)
        : tones('triangle', [420, 300], 0.06)
    case 'carFinished':
      return tones('square', [523, 659, 784], 0.09)
    default:
      return undefined
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as PixelRaceEffectUnion
  return shown.type === 'carFinished' && shown.place === 1
}

export const pixelRace: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PixelRaceSettings),
  SettingsFields: PixelRaceSettingsFields,
  PhoneView: PixelRacePhoneView,
  SpectatorView: PixelRaceSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
  sounds,
}
