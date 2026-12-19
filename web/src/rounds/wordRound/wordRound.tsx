import type { WordRoundEffectUnion, WordRoundSettings } from '@/generated/messages'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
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

export const wordRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as WordRoundSettings),
  SettingsFields: WordRoundSettingsFields,
  PhoneView: WordRoundPhoneView,
  SpectatorView: WordRoundSpectatorView,
  ExampleClip,
  avatarCues,
}
