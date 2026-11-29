import type { ComponentType } from 'react'
import type { PlaylistEntryView, RoundTypeView, RoundView } from '@/generated/messages'
import { testRound } from '@/rounds/testRound'

export type RoundSettings = PlaylistEntryView['settings']

export type SettingsFieldsProps = {
  settings: RoundSettings
  onChange: (settings: RoundSettings) => void
}

export type RoundContent = RoundView['content']

export type PhoneViewProps = {
  content: RoundContent
}

export type SpectatorViewProps = {
  content: RoundContent
}

export type RoundTypeBlocks = {
  summary: (settings: RoundSettings) => string
  SettingsFields: ComponentType<SettingsFieldsProps>
  PhoneView: ComponentType<PhoneViewProps>
  SpectatorView: ComponentType<SpectatorViewProps>
}

export const ROUND_TYPE_BLOCKS: Partial<Record<string, RoundTypeBlocks>> = {
  testRound,
}

export function nameOfRoundType(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypes.find((offered) => offered.id === roundType)?.name ?? roundType
}
