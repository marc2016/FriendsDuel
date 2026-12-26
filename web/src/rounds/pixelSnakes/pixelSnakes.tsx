import type { PixelSnakesEffectUnion, PixelSnakesSettings, Team } from '@/generated/messages'
import { PixelSnakesPhoneView } from '@/rounds/pixelSnakes/PixelSnakesPhoneView'
import { PixelSnakesSettingsFields } from '@/rounds/pixelSnakes/PixelSnakesSettingsFields'
import { PixelSnakesSpectatorView } from '@/rounds/pixelSnakes/PixelSnakesSpectatorView'
import { summary } from '@/rounds/pixelSnakes/pixelSnakesText'
import { ExampleClip } from '@/rounds/pixelSnakes/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'

const TEAMS: Team[] = ['RED', 'BLUE']

/** A crash shocks the player's figure; at the final whistle a team without the win looks sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const snakes = effect as PixelSnakesEffectUnion
  if (snakes.type === 'snakeCrash') {
    return [{ mood: 'shocked', player: snakes.player }]
  }
  if (snakes.type === 'finalWhistle') {
    return TEAMS.filter((team) => !snakes.winners.includes(team)).map((team) => ({
      mood: 'sad',
      team,
    }))
  }
  return []
}

function applauds(effect: RoundEffect) {
  const shown = effect as PixelSnakesEffectUnion
  return shown.type === 'finalWhistle' && shown.winners.length > 0
}

export const pixelSnakes: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PixelSnakesSettings),
  SettingsFields: PixelSnakesSettingsFields,
  PhoneView: PixelSnakesPhoneView,
  SpectatorView: PixelSnakesSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
}
