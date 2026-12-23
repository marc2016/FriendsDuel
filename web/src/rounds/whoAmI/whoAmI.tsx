import type { WhoAmIEffectUnion, WhoAmISettings, WhoAmIView } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
import { WhoAmIControls } from '@/rounds/whoAmI/WhoAmIControls'
import { WhoAmIPhoneView } from '@/rounds/whoAmI/WhoAmIPhoneView'
import { WhoAmISettingsFields } from '@/rounds/whoAmI/WhoAmISettingsFields'
import { WhoAmISpectatorView } from '@/rounds/whoAmI/WhoAmISpectatorView'
import { ExampleClip } from '@/rounds/whoAmI/ExampleClip'

function summary({
  packName,
  questionsPerPlayer,
  secondsPerTurn,
  maxMinutes,
  basePoints,
  pointsPerSpareQuestion,
}: WhoAmISettings) {
  return [
    packName ?? 'alle Pakete',
    `${questionsPerPlayer} Fragen`,
    `${secondsPerTurn} s je Zug`,
    `max. ${maxMinutes} min`,
    `${basePoints} + ${pointsPerSpareQuestion} je übrige Frage`,
  ].join(' · ')
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const whoAmIEffect = effect as WhoAmIEffectUnion
  return whoAmIEffect.type === 'missed' ? [{ mood: 'shocked', player: whoAmIEffect.player }] : []
}

// Every player has a line in the standing; more lines stay readable on the tall wall only.
const MOST_PLAYERS_ON_THE_BROAD_WALL = 8

const taskPanel: TaskPanel = {
  finished: (content) => {
    const { turn, players, reveal } = content as WhoAmIView
    if (reveal) return null
    return turn?.phase === 'VOTING'
      ? Object.fromEntries(
          players
            .filter(({ nickname }) => nickname !== turn.player)
            .map(({ nickname }) => [nickname, turn.voted.includes(nickname)]),
        )
      : undefined
  },
  Choices: WhoAmIControls,
}

export const whoAmI: RoundTypeBlocks = {
  summary: (settings) => summary(settings as WhoAmISettings),
  SettingsFields: WhoAmISettingsFields,
  PhoneView: WhoAmIPhoneView,
  answerField: { placeholder: 'Deine Frage, z. B. Bin ich ein Mensch?', maxLength: 120 },
  taskPanel,
  camera: (content) =>
    (content as WhoAmIView).players.length > MOST_PLAYERS_ON_THE_BROAD_WALL ? 'close' : 'wide',
  SpectatorView: WhoAmISpectatorView,
  ExampleClip,
  avatarCues,
}
