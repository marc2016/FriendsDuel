import type { QuizCakeEffectUnion, QuizCakeSettings, QuizCakeView } from '@/generated/messages'
import { ExampleClip } from '@/rounds/quizCake/ExampleClip'
import { QuizCakePhoneView } from '@/rounds/quizCake/QuizCakePhoneView'
import { QuizCakeSettingsFields } from '@/rounds/quizCake/QuizCakeSettingsFields'
import { QuizCakeSpectatorView } from '@/rounds/quizCake/QuizCakeSpectatorView'
import { progress, summary } from '@/rounds/quizCake/quizCakeText'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'

/** A wrong answer makes the whole team sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  return (effect as QuizCakeEffectUnion).wrong.map((team) => ({ mood: 'sad', team }))
}

function applauds(effect: RoundEffect) {
  return Object.values((effect as QuizCakeEffectUnion).points).some((points) => points > 0)
}

export const quizCake: RoundTypeBlocks = {
  summary: (settings) => summary(settings as QuizCakeSettings),
  SettingsFields: QuizCakeSettingsFields,
  PhoneView: QuizCakePhoneView,
  SpectatorView: QuizCakeSpectatorView,
  ExampleClip,
  camera: 'wide',
  taskPanel: {
    progress: (content) => progress(content as QuizCakeView),
    finished: (content) => {
      const { phase, players, finished } = content as QuizCakeView
      // The many topics of the vote need the room of the teams.
      return phase === 'answering'
        ? Object.fromEntries(players.map(({ nickname }) => [nickname, finished.includes(nickname)]))
        : null
    },
    ownAnswerField: () => true,
  },
  avatarCues,
  applauds,
}
