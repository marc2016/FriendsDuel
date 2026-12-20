import type { EstimationDuelEffectUnion, EstimationDuelSettings, Team } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/estimationDuel/ExampleClip'
import { EstimationDuelPhoneView } from '@/rounds/estimationDuel/EstimationDuelPhoneView'
import { EstimationDuelSettingsFields } from '@/rounds/estimationDuel/EstimationDuelSettingsFields'
import { EstimationDuelSpectatorView } from '@/rounds/estimationDuel/EstimationDuelSpectatorView'

const TEAMS: Team[] = ['RED', 'BLUE']

function summary({
  questions,
  pack,
  packName,
  secondsToEstimate,
  points,
  bullseyeBonus,
}: EstimationDuelSettings) {
  const count = questions === 1 ? '1 Frage' : `${questions} Fragen`
  const packs = pack === null ? 'alle Pakete' : packName
  const score = points === 1 ? '1 Punkt' : `${points} Punkte`
  const bonus = bullseyeBonus === 0 ? 'kein Bonus' : `Bonus ${bullseyeBonus}`
  return `${count} · ${packs} · ${secondsToEstimate} s · ${score} · ${bonus}`
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const duelEffect = effect as EstimationDuelEffectUnion
  if (duelEffect.type !== 'revealed') {
    return []
  }
  return TEAMS.filter((team) => !duelEffect.winners.includes(team)).map((team) => ({
    mood: 'sad',
    team,
  }))
}

export const estimationDuel: RoundTypeBlocks = {
  summary: (settings) => summary(settings as EstimationDuelSettings),
  SettingsFields: EstimationDuelSettingsFields,
  PhoneView: EstimationDuelPhoneView,
  answerField: { placeholder: 'Deine Schätzung', maxLength: 13, kind: 'number' },
  SpectatorView: EstimationDuelSpectatorView,
  ExampleClip,
  avatarCues,
}
