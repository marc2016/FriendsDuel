import type { WordRoundSettings } from '@/generated/messages'
import type { RoundTypeBlocks } from '@/rounds/roundTypes'
import { WordRoundPhoneView } from '@/rounds/wordRound/WordRoundPhoneView'
import { WordRoundSettingsFields } from '@/rounds/wordRound/WordRoundSettingsFields'
import { WordRoundSpectatorView } from '@/rounds/wordRound/WordRoundSpectatorView'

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

export const wordRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as WordRoundSettings),
  SettingsFields: WordRoundSettingsFields,
  PhoneView: WordRoundPhoneView,
  SpectatorView: WordRoundSpectatorView,
}
