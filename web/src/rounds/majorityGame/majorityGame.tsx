import type { MajorityGameEffectUnion, MajorityGameSettings, Team } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { MajorityGamePhoneView } from '@/rounds/majorityGame/MajorityGamePhoneView'
import { MajorityGameSettingsFields } from '@/rounds/majorityGame/MajorityGameSettingsFields'
import { MajorityGameSpectatorView } from '@/rounds/majorityGame/MajorityGameSpectatorView'
import { ExampleClip } from '@/rounds/majorityGame/ExampleClip'

function summary({ questions, pack, packName, secondsToAnswer, points }: MajorityGameSettings) {
  const count = questions === 1 ? '1 Frage' : `${questions} Fragen`
  const packs = pack === null ? 'alle Pakete' : packName
  const score = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${count} · ${packs} · ${secondsToAnswer} s · ${score}`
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
  SettingsFields: MajorityGameSettingsFields,
  PhoneView: MajorityGamePhoneView,
  answerField: { placeholder: 'Deine Antwort', maxLength: 40 },
  SpectatorView: MajorityGameSpectatorView,
  ExampleClip,
  avatarCues,
}
