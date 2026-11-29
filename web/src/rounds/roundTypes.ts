import type { ComponentType } from 'react'
import type { PlaylistEntryView } from '@/generated/messages'
import { testRound } from '@/rounds/testRound'

export type RoundSettings = PlaylistEntryView['settings']

export type SettingsFieldsProps = {
  settings: RoundSettings
  onChange: (settings: RoundSettings) => void
}

export type RoundTypeBlocks = {
  summary: (settings: RoundSettings) => string
  SettingsFields: ComponentType<SettingsFieldsProps>
}

export const ROUND_TYPE_BLOCKS: Partial<Record<string, RoundTypeBlocks>> = {
  testRound,
}
