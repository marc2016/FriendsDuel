import type { MajorityGameSettings } from '@/generated/messages'
import type { RoundTypeBlocks } from '@/rounds/roundTypes'
import { MajorityGamePhoneView } from '@/rounds/majorityGame/MajorityGamePhoneView'

function summary({ questions, secondsToAnswer, points }: MajorityGameSettings) {
  return `${questions} Fragen · alle Pakete · ${secondsToAnswer} s · ${points} Punkte`
}

export const majorityGame: RoundTypeBlocks = {
  summary: (settings) => summary(settings as MajorityGameSettings),
  SettingsFields: () => null,
  PhoneView: MajorityGamePhoneView,
  answerField: { placeholder: 'Deine Antwort', maxLength: 40 },
  SpectatorView: () => null,
}
