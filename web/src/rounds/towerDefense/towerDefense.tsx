import type { Team, TowerDefenseEffectUnion, TowerDefenseSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { TowerDefensePhoneView } from '@/rounds/towerDefense/TowerDefensePhoneView'
import { TowerDefenseSettingsFields } from '@/rounds/towerDefense/TowerDefenseSettingsFields'
import { TowerDefenseSpectatorView } from '@/rounds/towerDefense/TowerDefenseSpectatorView'
import { ExampleClip } from '@/rounds/towerDefense/ExampleClip'

const TEAMS: Team[] = ['RED', 'BLUE']

export function summary({ seconds, fieldMode, points }: TowerDefenseSettings) {
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} Min`
  const field = fieldMode === 'team' ? 'Teamfeld' : 'Feld je Spieler'
  return `${time} · ${field} · ${points === 1 ? '1 Punkt' : `${points} Punkte`}`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const towerEffect = effect as TowerDefenseEffectUnion
  if (towerEffect.type === 'breakthrough') {
    return towerEffect.field.startsWith('player:')
      ? [{ mood: 'shocked', player: towerEffect.field.slice('player:'.length) }]
      : [{ mood: 'shocked', team: towerEffect.fieldTeam }]
  }
  return TEAMS.filter((team) => !towerEffect.winners.includes(team)).map((team) => ({
    mood: 'sad',
    team,
  }))
}

function applauds(effect: RoundEffect) {
  const shown = effect as TowerDefenseEffectUnion
  return shown.type === 'finalWhistle' && shown.winners.length > 0
}

export const towerDefense: RoundTypeBlocks = {
  summary: (settings) => summary(settings as TowerDefenseSettings),
  SettingsFields: TowerDefenseSettingsFields,
  PhoneView: TowerDefensePhoneView,
  SpectatorView: TowerDefenseSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
  applauds,
}
