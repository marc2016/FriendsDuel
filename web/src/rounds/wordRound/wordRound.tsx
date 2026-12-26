import type { WordRoundEffectUnion, WordRoundSettings, WordRoundView } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
import { WordRoundControls } from '@/rounds/wordRound/WordRoundControls'
import { WordRoundPhoneView } from '@/rounds/wordRound/WordRoundPhoneView'
import { WordRoundSettingsFields } from '@/rounds/wordRound/WordRoundSettingsFields'
import { WordRoundSpectatorView } from '@/rounds/wordRound/WordRoundSpectatorView'
import { ExampleClip } from '@/rounds/wordRound/ExampleClip'

function summary({
  turns,
  categories,
  pack,
  packName,
  secondsToWrite,
  secondsToCheck,
}: WordRoundSettings) {
  const packs = pack === null ? 'alle Pakete' : packName
  return `${turns} × ${categories} Kategorien · ${packs} · ${secondsToWrite} s · Prüfen ${secondsToCheck} s`
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const wordEffect = effect as WordRoundEffectUnion
  if (wordEffect.type === 'stopped') {
    return [
      { mood: 'shocked', team: 'RED' },
      { mood: 'shocked', team: 'BLUE' },
    ]
  }
  if (wordEffect.type === 'decided' && !wordEffect.valid) {
    return [{ mood: 'sad', player: wordEffect.player }]
  }
  return []
}

// The table has a column for every player; more columns need the height of the tall wall.
const MOST_PLAYERS_ON_THE_BROAD_WALL = 4

const taskPanel: TaskPanel = {
  progress: (content) => {
    const { turnNumber, turnCount } = content as WordRoundView
    return turnCount === 0 ? undefined : `Durchgang ${turnNumber} von ${turnCount}`
  },
  // While the words are checked, the table has the room of the teams.
  finished: (content) => {
    const { phase, players, categories } = content as WordRoundView
    return phase === 'writing'
      ? Object.fromEntries(
          players.map(({ nickname, filled }) => [nickname, filled === categories.length]),
        )
      : null
  },
  figures: (content) => {
    const { phase, players, categories } = content as WordRoundView
    return phase === 'writing'
      ? Object.fromEntries(
          players.map(({ nickname, filled }) => [
            nickname,
            { says: `${filled}/${categories.length}` },
          ]),
        )
      : undefined
  },
  Choices: WordRoundControls,
}

function applauds(effect: RoundEffect) {
  const shown = effect as WordRoundEffectUnion
  return shown.type === 'scored' && Object.values(shown.points).some((points) => points > 0)
}

// Crossed out answers are mistakes; that somebody stopped the round is none.
function oohs(effect: RoundEffect) {
  const shown = effect as WordRoundEffectUnion
  return shown.type === 'decided' && !shown.valid
}

export const wordRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as WordRoundSettings),
  SettingsFields: WordRoundSettingsFields,
  PhoneView: WordRoundPhoneView,
  taskPanel,
  camera: (content) =>
    (content as WordRoundView).players.length > MOST_PLAYERS_ON_THE_BROAD_WALL ? 'close' : 'wide',
  SpectatorView: WordRoundSpectatorView,
  ExampleClip,
  avatarCues,
  applauds,
  oohs,
}
