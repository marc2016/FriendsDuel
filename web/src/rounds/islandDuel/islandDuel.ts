import type { IslandDuelEffectUnion, IslandDuelSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ExampleClip } from './ExampleClip'
import { IslandDuelPhoneView } from './IslandDuelPhoneView'
import { IslandDuelSettingsFields } from './IslandDuelSettingsFields'
import { IslandDuelSpectatorView } from './IslandDuelSpectatorView'
import { summary } from './islandText'

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as IslandDuelEffectUnion
  return shown.type === 'islandWon' && shown.team
    ? [{ mood: 'sad', team: shown.team === 'RED' ? 'BLUE' : 'RED' }]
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
  const shown = effect as IslandDuelEffectUnion
  switch (shown.type) {
    case 'islandDiceThrown':
      return tones('square', [220, 330, 260, 390, 300, 520], 0.06)
    case 'islandBuilt':
      return {
        ROAD: tones('triangle', [262, 330], 0.08),
        VILLAGE: tones('triangle', [330, 440, 554], 0.09),
        CASTLE: tones('triangle', [392, 523, 659, 784], 0.1),
      }[shown.building]
    case 'islandLongRoadWon':
      return tones('square', [523, 587, 659, 784], 0.08)
    default:
      return tones('square', [523, 659, 784, 1047], 0.14)
  }
}

export function applauds(effect: RoundEffect) {
  const shown = effect as IslandDuelEffectUnion
  return (
    shown.type === 'islandWon' ||
    shown.type === 'islandLongRoadWon' ||
    (shown.type === 'islandBuilt' && shown.building === 'CASTLE')
  )
}

export const islandDuel: RoundTypeBlocks = {
  summary: (settings) => summary(settings as IslandDuelSettings),
  SettingsFields: IslandDuelSettingsFields,
  PhoneView: IslandDuelPhoneView,
  SpectatorView: IslandDuelSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close', pageAroundField: true, ownAnswerField: () => true },
  avatarCues,
  applauds,
  sounds,
}
