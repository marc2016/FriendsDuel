import type {
  Team,
  UndercoverEffectUnion,
  UndercoverSettings,
  UndercoverView,
} from '@/generated/messages'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import type { AvatarCue, RoundEffect, RoundTypeBlocks, TaskPanel } from '@/rounds/roundTypes'
import { UndercoverControls } from '@/rounds/undercover/UndercoverControls'
import { UndercoverPhoneView } from '@/rounds/undercover/UndercoverPhoneView'
import { UndercoverSettingsFields } from '@/rounds/undercover/UndercoverSettingsFields'
import { UndercoverSpectatorView } from '@/rounds/undercover/UndercoverSpectatorView'
import { ExampleClip } from '@/rounds/undercover/ExampleClip'

export function summary({
  pairs,
  pack,
  packName,
  clueRounds,
  secondsPerClue,
  secondsToVote,
  points,
}: UndercoverSettings) {
  const count = pairs === 1 ? '1 Wortpaar' : `${pairs} Wortpaare`
  const packs = pack === null ? 'alle Pakete' : packName
  const rounds = clueRounds === 1 ? '1 Hinweisrunde' : `${clueRounds} Hinweisrunden`
  const score = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${count} · ${packs} · ${rounds} · ${secondsPerClue} s je Hinweis · ${secondsToVote} s Abstimmung · ${score}`
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const undercoverEffect = effect as UndercoverEffectUnion
  if (undercoverEffect.type === 'unmasked') {
    return [{ mood: 'shocked', player: undercoverEffect.spy }]
  }
  if (undercoverEffect.type === 'revealed') {
    return (Object.entries(undercoverEffect.points) as [Team, number][])
      .filter(([, points]) => points === 0)
      .map(([team]) => ({ mood: 'sad', team }))
  }
  return []
}

// Every player has a card with their clues; more cards stay readable on the tall wall only.
const MOST_PLAYERS_ON_THE_BROAD_WALL = 8

const taskPanel: TaskPanel = {
  progress: (content) => {
    const { passNumber, passCount } = content as UndercoverView
    return passCount === 0 ? undefined : `Wortpaar ${passNumber} von ${passCount}`
  },
  finished: (content) => {
    const { phase, players, voted } = content as UndercoverView
    if (phase === 'revealing') return null
    return phase === 'voting'
      ? Object.fromEntries(players.map(({ nickname }) => [nickname, voted.includes(nickname)]))
      : undefined
  },
  figures: (content) => {
    const { players, clues, phase } = content as UndercoverView
    if (phase === 'revealing' || !roomAboveHeads(players)) return undefined
    return Object.fromEntries(
      players.map(({ nickname }) => {
        const said = clues.flatMap((round) => round.filter((clue) => clue.nickname === nickname))
        return [nickname, { says: said.map(({ text }) => text ?? '–').join(' · ') || undefined }]
      }),
    )
  },
  Choices: UndercoverControls,
}

function applauds(effect: RoundEffect) {
  const shown = effect as UndercoverEffectUnion
  return (
    (shown.type === 'revealed' || shown.type === 'guessAccepted') &&
    Object.values(shown.points).some((points) => points > 0)
  )
}

export const undercover: RoundTypeBlocks = {
  summary: (settings) => summary(settings as UndercoverSettings),
  SettingsFields: UndercoverSettingsFields,
  PhoneView: UndercoverPhoneView,
  answerField: { placeholder: 'Dein Hinweis', maxLength: 30 },
  taskPanel,
  camera: (content) =>
    (content as UndercoverView).players.length > MOST_PLAYERS_ON_THE_BROAD_WALL ? 'close' : 'wide',
  SpectatorView: UndercoverSpectatorView,
  ExampleClip,
  avatarCues,
  applauds,
}
