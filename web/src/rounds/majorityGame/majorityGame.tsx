import type { MajorityGameEffectUnion, MajorityGameSettings, Team } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { MajorityGamePhoneView } from '@/rounds/majorityGame/MajorityGamePhoneView'
import { MajorityGameSpectatorView } from '@/rounds/majorityGame/MajorityGameSpectatorView'

function summary({ questions, secondsToAnswer, points }: MajorityGameSettings) {
  return `${questions} Fragen · alle Pakete · ${secondsToAnswer} s · ${points} Punkte`
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const majorityEffect = effect as MajorityGameEffectUnion
  if (majorityEffect.type !== 'revealed') {
    return []
  }
  return (Object.entries(majorityEffect.points) as [Team, number][])
    .filter(([, points]) => points === 0)
    .map(([team]) => ({ mood: 'sad', team }))
}

export const majorityGame: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MajorityGameSettings),
  SettingsFields: () => null,
  PhoneView: MajorityGamePhoneView,
  answerField: { placeholder: 'Deine Antwort', maxLength: 40 },
  SpectatorView: MajorityGameSpectatorView,
  avatarCues,
}
