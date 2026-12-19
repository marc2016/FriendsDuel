import type { MusicQuizEffectUnion, MusicQuizSettings, Team } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/musicQuiz/ExampleClip'
import { MusicQuizPhoneView } from '@/rounds/musicQuiz/MusicQuizPhoneView'
import { MusicQuizSettingsFields } from '@/rounds/musicQuiz/MusicQuizSettingsFields'
import { MusicQuizSpectatorView } from '@/rounds/musicQuiz/MusicQuizSpectatorView'
import { summary } from '@/rounds/musicQuiz/texts'

const TEAMS: Team[] = ['RED', 'BLUE']

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const musicEffect = effect as MusicQuizEffectUnion
  switch (musicEffect.type) {
    case 'wrongAnswer':
      return [{ mood: 'shocked', player: musicEffect.player }]
    case 'unsolved':
      return TEAMS.map((team) => ({ mood: 'sad', team }))
    default:
      return []
  }
}

export const musicQuiz: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MusicQuizSettings),
  SettingsFields: MusicQuizSettingsFields,
  PhoneView: MusicQuizPhoneView,
  SpectatorView: MusicQuizSpectatorView,
  ExampleClip,
  answerField: { placeholder: 'Titel des Liedes', maxLength: 100 },
  avatarCues,
}
