import type {
  DrawingGuessEffectUnion,
  DrawingGuessSettings,
  DrawingGuessView,
} from '@/generated/messages'
import { DrawingGuessPhoneView } from '@/rounds/drawingGuess/DrawingGuessPhoneView'
import { DrawingGuessSettingsFields } from '@/rounds/drawingGuess/DrawingGuessSettingsFields'
import { DrawingGuessSpectatorView } from '@/rounds/drawingGuess/DrawingGuessSpectatorView'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/drawingGuess/ExampleClip'

const DIFFICULTY_NAMES: Record<string, string> = {
  leicht: 'leicht',
  mittel: 'mittel',
  schwer: 'schwer',
}

export function summary({
  picturesPerTeam,
  pack,
  packName,
  difficulty,
  secondsToDraw,
  ownTeamSeconds,
  points,
}: DrawingGuessSettings) {
  const pictures = picturesPerTeam === 1 ? '1 Bild je Team' : `${picturesPerTeam} Bilder je Team`
  const packs = pack === null ? 'alle Pakete' : (packName ?? pack)
  const level = difficulty === null ? 'gemischt' : (DIFFICULTY_NAMES[difficulty] ?? difficulty)
  const score = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${pictures} · ${packs} · ${level} · ${secondsToDraw} s (${ownTeamSeconds} s eigenes Team) · ${score}`
}

/** A picture nobody guessed, or one the other team stole, saddens the drawer's team. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const drawingEffect = effect as DrawingGuessEffectUnion
  if (drawingEffect.type === 'unsolved') {
    return [{ mood: 'sad', team: drawingEffect.drawerTeam }]
  }
  if (drawingEffect.type === 'solved' && drawingEffect.team !== drawingEffect.drawerTeam) {
    return [{ mood: 'sad', team: drawingEffect.drawerTeam }]
  }
  return []
}

function applauds(effect: RoundEffect) {
  const shown = effect as DrawingGuessEffectUnion
  return shown.type === 'solved'
}

export const drawingGuess: RoundTypeBlocks = {
  summary: (settings) => summary(settings as DrawingGuessSettings),
  SettingsFields: DrawingGuessSettingsFields,
  PhoneView: DrawingGuessPhoneView,
  SpectatorView: DrawingGuessSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    pageAroundField: true,
    // The last guess of everybody; with larger teams the guesses stand beside the sheet.
    figures: (content, players) => {
      const { guesses, phase } = content as DrawingGuessView
      if (phase !== 'DRAWING' || !roomAboveHeads(players)) return undefined
      return Object.fromEntries(
        guesses.map(({ player, text, near }) => [
          player,
          { says: near ? 'Nah dran!' : (text ?? '') },
        ]),
      )
    },
  },
  answerField: { placeholder: 'Dein Tipp', maxLength: 40 },
  avatarCues,
  applauds,
}
