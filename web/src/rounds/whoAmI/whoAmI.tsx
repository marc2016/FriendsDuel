import type { WhoAmIEffectUnion, WhoAmISettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { WhoAmIPhoneView } from '@/rounds/whoAmI/WhoAmIPhoneView'
import { WhoAmISettingsFields } from '@/rounds/whoAmI/WhoAmISettingsFields'
import { WhoAmISpectatorView } from '@/rounds/whoAmI/WhoAmISpectatorView'
import { ExampleClip } from '@/rounds/whoAmI/ExampleClip'

function summary({
  packName,
  questionsPerPlayer,
  secondsPerTurn,
  maxMinutes,
  basePoints,
  pointsPerSpareQuestion,
}: WhoAmISettings) {
  return [
    packName ?? 'alle Pakete',
    `${questionsPerPlayer} Fragen`,
    `${secondsPerTurn} s je Zug`,
    `max. ${maxMinutes} min`,
    `${basePoints} + ${pointsPerSpareQuestion} je übrige Frage`,
  ].join(' · ')
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const whoAmIEffect = effect as WhoAmIEffectUnion
  return whoAmIEffect.type === 'missed' ? [{ mood: 'shocked', player: whoAmIEffect.player }] : []
}

export const whoAmI: RoundTypeBlocks = {
  summary: (settings) => summary(settings as WhoAmISettings),
  SettingsFields: WhoAmISettingsFields,
  PhoneView: WhoAmIPhoneView,
  answerField: { placeholder: 'Deine Frage, z. B. Bin ich ein Mensch?', maxLength: 120 },
  SpectatorView: WhoAmISpectatorView,
  ExampleClip,
  avatarCues,
}
