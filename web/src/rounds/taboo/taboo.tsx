import type { TabooEffectUnion, TabooSettings, TabooView } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
import { TabooControls } from '@/rounds/taboo/TabooControls'
import { TabooPhoneView } from '@/rounds/taboo/TabooPhoneView'
import { TabooSettingsFields } from '@/rounds/taboo/TabooSettingsFields'
import { TabooSpectatorView } from '@/rounds/taboo/TabooSpectatorView'
import { ExampleClip } from '@/rounds/taboo/ExampleClip'

export function summary({
  turnsPerTeam,
  secondsPerTurn,
  pointsPerTerm,
  explaining,
  pack,
  packName,
}: TabooSettings) {
  return [
    turnsPerTeam === 1 ? '1 Zug je Team' : `${turnsPerTeam} Züge je Team`,
    `${secondsPerTurn} s`,
    pointsPerTerm === 1 ? '1 Punkt' : `${pointsPerTerm} Punkte`,
    explaining === 'TYPED' ? 'getippt' : 'gesprochen',
    pack === null ? 'alle Pakete' : packName,
  ].join(' · ')
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const tabooEffect = effect as TabooEffectUnion
  if (tabooEffect.type === 'cardDone' && tabooEffect.outcome === 'VIOLATION') {
    return [{ mood: 'shocked', player: tabooEffect.explainer }]
  }
  if (tabooEffect.type === 'turnOver' && tabooEffect.points < 0) {
    return [{ mood: 'sad', team: tabooEffect.team }]
  }
  return []
}

const taskPanel: TaskPanel = {
  progress: (content) => {
    const { turnNumber, turnCount } = content as TabooView
    return turnCount === 0 ? undefined : `Zug ${turnNumber} von ${turnCount}`
  },
  Choices: TabooControls,
}

function applauds(effect: RoundEffect) {
  const shown = effect as TabooEffectUnion
  return shown.type === 'turnOver' && shown.points > 0
}

export const taboo: RoundTypeBlocks = {
  summary: (settings) => summary(settings as TabooSettings),
  thinkingBotsSitOut: (settings) => (settings as TabooSettings).explaining === 'SPOKEN',
  SettingsFields: TabooSettingsFields,
  PhoneView: TabooPhoneView,
  answerField: { placeholder: 'Dein Tipp', maxLength: 60 },
  taskPanel,
  camera: 'wide',
  SpectatorView: TabooSpectatorView,
  ExampleClip,
  avatarCues,
  applauds,
}
