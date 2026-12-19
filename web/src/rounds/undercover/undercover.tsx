import type { Team, UndercoverEffectUnion, UndercoverSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { UndercoverPhoneView } from '@/rounds/undercover/UndercoverPhoneView'
import { UndercoverSettingsFields } from '@/rounds/undercover/UndercoverSettingsFields'
import { UndercoverSpectatorView } from '@/rounds/undercover/UndercoverSpectatorView'
import { ExampleClip } from '@/rounds/undercover/ExampleClip'

export function summary({
  pairs,
  pack,
  packName,
  clueRounds,
  secondsPerClue,
  secondsToVote,
  points,
}: UndercoverSettings) {
  const count = pairs === 1 ? '1 Wortpaar' : `${pairs} Wortpaare`
  const packs = pack === null ? 'alle Pakete' : packName
  const rounds = clueRounds === 1 ? '1 Hinweisrunde' : `${clueRounds} Hinweisrunden`
  const score = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${count} · ${packs} · ${rounds} · ${secondsPerClue} s je Hinweis · ${secondsToVote} s Abstimmung · ${score}`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const undercoverEffect = effect as UndercoverEffectUnion
  if (undercoverEffect.type === 'unmasked') {
    return [{ mood: 'shocked', player: undercoverEffect.spy }]
  }
  if (undercoverEffect.type === 'revealed') {
    return (Object.entries(undercoverEffect.points) as [Team, number][])
      .filter(([, points]) => points === 0)
      .map(([team]) => ({ mood: 'sad', team }))
  }
  return []
}

export const undercover: RoundTypeBlocks = {
  summary: (settings) => summary(settings as UndercoverSettings),
  SettingsFields: UndercoverSettingsFields,
  PhoneView: UndercoverPhoneView,
  answerField: { placeholder: 'Dein Hinweis', maxLength: 30 },
  SpectatorView: UndercoverSpectatorView,
  ExampleClip,
  avatarCues,
}
