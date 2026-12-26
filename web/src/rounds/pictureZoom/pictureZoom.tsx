import type {
  PictureZoomEffectUnion,
  PictureZoomSettings,
  PictureZoomView,
  Team,
} from '@/generated/messages'
import { PictureZoomPhoneView } from '@/rounds/pictureZoom/PictureZoomPhoneView'
import { PictureZoomSettingsFields } from '@/rounds/pictureZoom/PictureZoomSettingsFields'
import { PictureZoomSpectatorView } from '@/rounds/pictureZoom/PictureZoomSpectatorView'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/pictureZoom/ExampleClip'

const TEAMS: Team[] = ['RED', 'BLUE']

function summary({ pictures, pack, packName, secondsToFull }: PictureZoomSettings) {
  const count = pictures === 1 ? '1 Bild' : `${pictures} Bilder`
  const packs = pack === null ? 'alle Pakete' : packName
  return `${count} · ${packs} · ${secondsToFull} s`
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const zoomEffect = effect as PictureZoomEffectUnion
  switch (zoomEffect.type) {
    case 'wrongAnswer':
      return [{ mood: 'shocked', player: zoomEffect.player }]
    case 'unsolved':
      return TEAMS.map((team) => ({ mood: 'sad', team }))
    default:
      return []
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as PictureZoomEffectUnion
  return shown.type === 'solved'
}

export const pictureZoom: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PictureZoomSettings),
  SettingsFields: PictureZoomSettingsFields,
  spokenAnswers: true,
  PhoneView: PictureZoomPhoneView,
  SpectatorView: PictureZoomSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    onTelevision: (content) => {
      const { phase, solution } = content as PictureZoomView
      return phase !== 'unavailable' && phase !== 'over' && !solution
    },
  },
  answerField: { placeholder: 'Was ist das?', maxLength: 60 },
  avatarCues,
  applauds,
}
