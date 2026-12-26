import type {
  BluffGameEffectUnion,
  BluffGameSettings,
  BluffGameView,
  Team,
} from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
import { BluffGamePhoneView } from '@/rounds/bluffGame/BluffGamePhoneView'
import { BluffGameSettingsFields } from '@/rounds/bluffGame/BluffGameSettingsFields'
import { BluffGameSpectatorView } from '@/rounds/bluffGame/BluffGameSpectatorView'
import { BluffChoices } from '@/rounds/bluffGame/BluffChoices'
import { ExampleClip } from '@/rounds/bluffGame/ExampleClip'

export function summary({
  questions,
  pack,
  packName,
  secondsToBluff,
  secondsToVote,
  pointsForTruth,
  pointsPerFooled,
}: BluffGameSettings) {
  const count = questions === 1 ? '1 Frage' : `${questions} Fragen`
  const packs = pack === null ? 'alle Pakete' : packName
  return `${count} · ${packs} · ${secondsToBluff} s / ${secondsToVote} s · ${pointsForTruth} + ${pointsPerFooled} Punkte`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const bluffEffect = effect as BluffGameEffectUnion
  if (bluffEffect.type === 'authorsShown') {
    const fooled = new Set(Object.values(bluffEffect.fooledBy).flat())
    return [...fooled].map((player) => ({ mood: 'shocked', player }))
  }
  if (bluffEffect.type === 'truthShown') {
    return (Object.entries(bluffEffect.points) as [Team, number][])
      .filter(([, points]) => points === 0)
      .map(([team]) => ({ mood: 'sad', team }))
  }
  return []
}

// Every player adds an answer, and at the reveal each takes three lines; more than these stay
// readable from the sofa on the tall wall only.
const MOST_PLAYERS_ON_THE_BROAD_WALL = 4

const taskPanel: TaskPanel = {
  // For the vote the answers need the question above them.
  onTelevision: (content) => (content as BluffGameView).phase === 'bluffing',
  progress: (content) => {
    const { questionNumber, questionCount } = content as BluffGameView
    return questionCount === 0 ? undefined : `Frage ${questionNumber} von ${questionCount}`
  },
  finished: (content) => {
    const { phase, players, bluffed, voted } = content as BluffGameView
    const done = phase === 'voting' ? voted : bluffed
    return phase === 'bluffing' || phase === 'voting'
      ? Object.fromEntries(players.map(({ nickname }) => [nickname, done.includes(nickname)]))
      : null
  },
  Choices: BluffChoices,
}

function applauds(effect: RoundEffect) {
  const shown = effect as BluffGameEffectUnion
  return shown.type === 'truthShown' && Object.values(shown.points).some((points) => points > 0)
}

export const bluffGame: RoundTypeBlocks = {
  summary: (settings) => summary(settings as BluffGameSettings),
  SettingsFields: BluffGameSettingsFields,
  PhoneView: BluffGamePhoneView,
  answerField: { placeholder: 'Deine erfundene Antwort', maxLength: 40 },
  taskPanel,
  camera: (content) =>
    (content as BluffGameView).players.length > MOST_PLAYERS_ON_THE_BROAD_WALL ? 'close' : 'wide',
  SpectatorView: BluffGameSpectatorView,
  ExampleClip,
  avatarCues,
  applauds,
}
