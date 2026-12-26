import type { MapPinEffectUnion, MapPinSettings, MapPinView } from '@/generated/messages'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import { ExampleClip } from '@/rounds/mapPin/ExampleClip'
import { MapPinPhoneView } from '@/rounds/mapPin/MapPinPhoneView'
import { MapPinSettingsFields } from '@/rounds/mapPin/MapPinSettingsFields'
import { MapPinSpectatorView } from '@/rounds/mapPin/MapPinSpectatorView'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'

export function summary({ places, pack, packName, secondsToPin, points }: MapPinSettings) {
  return [
    places === 1 ? '1 Ort' : `${places} Orte`,
    pack === null ? 'alle Pakete' : (packName ?? pack),
    `${secondsToPin} s`,
    points === 1 ? '1 Punkt' : `${points} Punkte`,
  ].join(' · ')
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const pinEffect = effect as MapPinEffectUnion
  return pinEffect.type !== 'revealed'
    ? []
    : (['RED', 'BLUE'] as const)
        .filter((team) => !pinEffect.winners.includes(team))
        .map((team) => ({ mood: 'sad', team }))
}

export function sounds(effect: RoundEffect): Tone[] {
  return (effect as MapPinEffectUnion).type === 'locked'
    ? [{ type: 'square', frequency: 520, endFrequency: 260, delay: 0, duration: 0.08 }]
    : [523, 659, 784].map((frequency, index) => ({
        type: 'square',
        frequency,
        delay: 0.6 + index * 0.12,
        duration: 0.2,
      }))
}

function applauds(effect: RoundEffect) {
  const shown = effect as MapPinEffectUnion
  return shown.type === 'revealed' && shown.winners.length > 0
}

export const mapPin: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MapPinSettings),
  SettingsFields: MapPinSettingsFields,
  PhoneView: MapPinPhoneView,
  SpectatorView: MapPinSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    ownAnswerField: () => true,
    figures: (content, players) => {
      const { locked, reveal } = content as MapPinView
      if (!roomAboveHeads(players)) return undefined
      return reveal
        ? Object.fromEntries(
            reveal.pins.map(({ nickname, kilometres }) => [nickname, { says: `${kilometres} km` }]),
          )
        : Object.fromEntries(locked.map((nickname) => [nickname, { says: '✓' }]))
    },
  },
  avatarCues,
  applauds,
  sounds,
}
