import type {
  PictureWhispersEffectUnion,
  PictureWhispersPhase,
  PictureWhispersSettings,
  PictureWhispersView,
} from '@/generated/messages'
import { ExampleClip } from '@/rounds/pictureWhispers/ExampleClip'
import { PictureWhispersPhoneView } from '@/rounds/pictureWhispers/PictureWhispersPhoneView'
import { PictureWhispersSettingsFields } from '@/rounds/pictureWhispers/PictureWhispersSettingsFields'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'
import { progress } from '@/rounds/pictureWhispers/progress'
import { sounds } from '@/rounds/pictureWhispers/whisperEffects'
import type { RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'

export function summary({
  packName,
  secondsToDraw,
  secondsToDescribe,
  pointsPerVote,
}: PictureWhispersSettings) {
  const points = pointsPerVote === 1 ? '1 Punkt' : `${pointsPerVote} Punkte`
  return `${packName ?? 'alle Pakete'} · ${secondsToDraw} s zeichnen · ${secondsToDescribe} s beschreiben · ${points} je Stimme`
}

// The phases in which everybody has something to do.
const LAMP_PHASES: PictureWhispersPhase[] = ['CHOOSING', 'PASSING', 'VOTING']

const taskPanel: TaskPanel = {
  camera: 'close',
  pageAroundField: true,
  progress: (content) => progress(content as PictureWhispersView),
  finished: (content) => {
    const { phase, players, done } = content as PictureWhispersView
    return LAMP_PHASES.includes(phase)
      ? Object.fromEntries(players.map(({ nickname }) => [nickname, done.includes(nickname)]))
      : null
  },
  ownAnswerField: () => true,
}

function applauds(effect: RoundEffect) {
  const shown = effect as PictureWhispersEffectUnion
  return shown.type === 'votesShown' && shown.winners.length > 0
}

export const pictureWhispers: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PictureWhispersSettings),
  SettingsFields: PictureWhispersSettingsFields,
  PhoneView: PictureWhispersPhoneView,
  SpectatorView: PictureWhispersSpectatorView,
  ExampleClip,
  applauds,
  taskPanel,
  sounds,
}
