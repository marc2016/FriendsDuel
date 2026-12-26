import type {
  SameWavelengthEffectUnion,
  SameWavelengthSettings,
  SameWavelengthView,
} from '@/generated/messages'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/sameWavelength/ExampleClip'
import { SameWavelengthPhoneView } from '@/rounds/sameWavelength/SameWavelengthPhoneView'
import { SameWavelengthSettingsFields } from '@/rounds/sameWavelength/SameWavelengthSettingsFields'
import { SameWavelengthSpectatorView } from '@/rounds/sameWavelength/SameWavelengthSpectatorView'
import type { Tone } from '@/sound/SoundBoard'

export function summary({
  turnsPerTeam,
  secondsForHint,
  secondsToAdjust,
  pack,
  packName,
}: SameWavelengthSettings) {
  return [
    turnsPerTeam === 1 ? '1 Durchgang je Team' : `${turnsPerTeam} Durchgänge je Team`,
    `${secondsForHint} s Hinweis`,
    `${secondsToAdjust} s Einstellen`,
    pack === null ? 'alle Pakete' : (packName ?? pack),
  ].join(' · ')
}

/** A miss saddens the team that set the pointer, or everybody when all play together. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const wavelengthEffect = effect as SameWavelengthEffectUnion
  if (wavelengthEffect.type !== 'revealed' || wavelengthEffect.points > 0) {
    return []
  }
  const teams =
    wavelengthEffect.team === null ? (['RED', 'BLUE'] as const) : [wavelengthEffect.team]
  return teams.map((team) => ({ mood: 'sad', team }))
}

export function sounds(effect: RoundEffect): Tone[] | undefined {
  const wavelengthEffect = effect as SameWavelengthEffectUnion
  if (wavelengthEffect.type === 'hintGiven') {
    return [{ type: 'sine', frequency: 660, endFrequency: 880, delay: 0, duration: 0.25 }]
  }
  if (wavelengthEffect.type !== 'revealed') {
    return undefined
  }
  if (wavelengthEffect.points === 0) {
    return [{ type: 'triangle', frequency: 260, endFrequency: 130, delay: 0.5, duration: 0.5 }]
  }
  // One note more for every point, on a rising chord.
  return [523, 659, 784, 1047].slice(0, wavelengthEffect.points).map((frequency, index) => ({
    type: 'square',
    frequency,
    delay: 0.5 + index * 0.12,
    duration: 0.2,
  }))
}

function applauds(effect: RoundEffect) {
  const shown = effect as SameWavelengthEffectUnion
  return shown.type === 'revealed' && shown.points > 0
}

export const sameWavelength: RoundTypeBlocks = {
  summary: (settings) => summary(settings as SameWavelengthSettings),
  SettingsFields: SameWavelengthSettingsFields,
  PhoneView: SameWavelengthPhoneView,
  SpectatorView: SameWavelengthSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    figures: (content, players) => {
      const { phase, pointers, tipped, tips } = content as SameWavelengthView
      if (!roomAboveHeads(players)) return undefined
      if (phase === 'ADJUSTING' || phase === 'LAST_CALL') {
        return Object.fromEntries([
          ...pointers.filter(({ locked }) => locked).map(({ player }) => [player, { says: '✓' }]),
          ...tipped.map((player) => [player, { says: '✓' }]),
        ])
      }
      return phase === 'REVEALED'
        ? Object.fromEntries(
            tips.map(({ player, side }) => [player, { says: side === 'LEFT' ? '◀' : '▶' }]),
          )
        : undefined
    },
  },
  avatarCues,
  applauds,
  sounds,
}
