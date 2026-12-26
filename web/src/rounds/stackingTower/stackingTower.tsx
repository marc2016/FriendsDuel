import type {
  StackingTowerEffectUnion,
  StackingTowerSettings,
  StackingTowerView,
  Team,
} from '@/generated/messages'
import { ExampleClip } from '@/rounds/stackingTower/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { StackingTowerPhoneView } from '@/rounds/stackingTower/StackingTowerPhoneView'
import { StackingTowerSettingsFields } from '@/rounds/stackingTower/StackingTowerSettingsFields'
import { StackingTowerSpectatorView } from '@/rounds/stackingTower/StackingTowerSpectatorView'
import { summary } from '@/rounds/stackingTower/stackingTowerText'

const TEAMS: Team[] = ['RED', 'BLUE']

/** A missed brick shocks its player; at the end the figures of a team without the win are sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as StackingTowerEffectUnion
  if (shown.type === 'dropped' && shown.outcome === 'miss') {
    return [{ mood: 'shocked', player: shown.player }]
  }
  if (shown.type === 'finished') {
    return TEAMS.filter((team) => !shown.winners.includes(team)).map((team) => ({
      mood: 'sad',
      team,
    }))
  }
  return []
}

function applauds(effect: RoundEffect) {
  const shown = effect as StackingTowerEffectUnion
  return shown.type === 'finished' && shown.winners.length > 0
}

export const stackingTower: RoundTypeBlocks = {
  summary: (settings) => summary(settings as StackingTowerSettings),
  SettingsFields: StackingTowerSettingsFields,
  PhoneView: StackingTowerPhoneView,
  SpectatorView: StackingTowerSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    figures: (content) => {
      const { towers, phase } = content as StackingTowerView
      if (phase === 'result' || phase === 'over') return undefined
      return Object.fromEntries(
        towers.flatMap(({ atTurn, nextUp }) =>
          nextUp && nextUp !== atTurn ? [[nextUp, { says: 'Danach ich' }]] : [],
        ),
      )
    },
  },
  avatarCues,
  applauds,
  ownBuzzer: true,
}
