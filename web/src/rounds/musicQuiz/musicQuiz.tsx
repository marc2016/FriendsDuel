import type {
  MusicQuizEffectUnion,
  MusicQuizSettings,
  MusicQuizView,
  Team,
} from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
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

const taskPanel: TaskPanel = {
  progress: (content) => {
    const { phase, songNumber, songCount } = content as MusicQuizView
    return phase === 'unavailable' || songCount === 0
      ? undefined
      : `Lied ${songNumber} von ${songCount}`
  },
  finished: (content) => ((content as MusicQuizView).reveal ? null : undefined),
}

function applauds(effect: RoundEffect) {
  const shown = effect as MusicQuizEffectUnion
  return shown.type === 'solved' || shown.type === 'answerAccepted'
}

export const musicQuiz: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MusicQuizSettings),
  SettingsFields: MusicQuizSettingsFields,
  spokenAnswers: true,
  PhoneView: MusicQuizPhoneView,
  taskPanel,
  camera: 'wide',
  SpectatorView: MusicQuizSpectatorView,
  ExampleClip,
  answerField: { placeholder: 'Titel des Liedes', maxLength: 100 },
  avatarCues,
  applauds,
}
