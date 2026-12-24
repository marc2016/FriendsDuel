import type { PictureWhispersSettings, PictureWhispersView } from '@/generated/messages'
import { ExampleClip } from '@/rounds/pictureWhispers/ExampleClip'
import { PictureWhispersPhoneView } from '@/rounds/pictureWhispers/PictureWhispersPhoneView'
import { PictureWhispersSettingsFields } from '@/rounds/pictureWhispers/PictureWhispersSettingsFields'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'
import { progress } from '@/rounds/pictureWhispers/progress'
import type { RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'

export function summary({
  packName,
  secondsToDraw,
  secondsToDescribe,
  pointsPerVote,
}: PictureWhispersSettings) {
  const points = pointsPerVote === 1 ? '1 Punkt' : `${pointsPerVote} Punkte`
  return `${packName ?? 'alle Pakete'} · ${secondsToDraw} s zeichnen · ${secondsToDescribe} s beschreiben · ${points} je Stimme`
}

const taskPanel: TaskPanel = {
  camera: 'close',
  progress: (content) => progress(content as PictureWhispersView),
  finished: (content) => {
    const { phase, players, done } = content as PictureWhispersView
    return phase === 'OVER'
      ? null
      : Object.fromEntries(players.map(({ nickname }) => [nickname, done.includes(nickname)]))
  },
  ownAnswerField: () => true,
}

export const pictureWhispers: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PictureWhispersSettings),
  SettingsFields: PictureWhispersSettingsFields,
  PhoneView: PictureWhispersPhoneView,
  SpectatorView: PictureWhispersSpectatorView,
  ExampleClip,
  taskPanel,
}
