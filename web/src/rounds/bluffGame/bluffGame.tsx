import type { BluffGameEffectUnion, BluffGameSettings, Team } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { BluffGamePhoneView } from '@/rounds/bluffGame/BluffGamePhoneView'
import { BluffGameSettingsFields } from '@/rounds/bluffGame/BluffGameSettingsFields'
import { BluffGameSpectatorView } from '@/rounds/bluffGame/BluffGameSpectatorView'
import { ExampleClip } from '@/rounds/bluffGame/ExampleClip'

export function summary({
  questions,
  pack,
  packName,
  secondsToBluff,
  secondsToVote,
  pointsForTruth,
  pointsPerFooled,
}: BluffGameSettings) {
  const count = questions === 1 ? '1 Frage' : `${questions} Fragen`
  const packs = pack === null ? 'alle Pakete' : packName
  return `${count} · ${packs} · ${secondsToBluff} s / ${secondsToVote} s · ${pointsForTruth} + ${pointsPerFooled} Punkte`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const bluffEffect = effect as BluffGameEffectUnion
  if (bluffEffect.type === 'authorsShown') {
    const fooled = new Set(Object.values(bluffEffect.fooledBy).flat())
    return [...fooled].map((player) => ({ mood: 'shocked', player }))
  }
  if (bluffEffect.type === 'truthShown') {
    return (Object.entries(bluffEffect.points) as [Team, number][])
      .filter(([, points]) => points === 0)
      .map(([team]) => ({ mood: 'sad', team }))
  }
  return []
}

export const bluffGame: RoundTypeBlocks = {
  summary: (settings) => summary(settings as BluffGameSettings),
  SettingsFields: BluffGameSettingsFields,
  PhoneView: BluffGamePhoneView,
  answerField: { placeholder: 'Deine erfundene Antwort', maxLength: 40 },
  SpectatorView: BluffGameSpectatorView,
  ExampleClip,
  avatarCues,
}
