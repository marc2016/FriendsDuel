import type { ComponentType } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import type {
  PlaylistEntryView,
  RoundAction,
  RoundEffectOccurred,
  RoundTypeView,
  RoundView,
  Team,
} from '@/generated/messages'
import { testRound } from '@/rounds/testRound'
import { posterRound } from '@/rounds/posterRound'
import { surveyBoard } from '@/rounds/surveyBoard'
import { majorityGame } from '@/rounds/majorityGame/majorityGame'
import { undercover } from '@/rounds/undercover/undercover'

export type RoundSettings = PlaylistEntryView['settings']

export type SettingsFieldsProps = {
  settings: RoundSettings
  onChange: (settings: RoundSettings) => void
  idPrefix: string
  choices: RoundTypeView['settingsChoices']
}

export type RoundContent = RoundView['content']

export type Act = (action: RoundAction, input?: { text?: string; choice?: number }) => void

export type PhoneViewProps = {
  content: RoundContent
  allowedActions: RoundAction[]
  act: Act
  problem?: string
}

export type SpectatorViewProps = {
  content: RoundContent
}

export type RoundEffect = RoundEffectOccurred['effect']

export type AvatarCue = {
  mood: Extract<AvatarMood, 'shocked' | 'sad'>
  team?: Team
  player?: string
}

export type AnswerFieldSettings = {
  placeholder: string
  maxLength: number
}

export const DEFAULT_ANSWER_FIELD: AnswerFieldSettings = {
  placeholder: 'Antwort eingeben',
  maxLength: 200,
}

export type RoundTypeBlocks = {
  summary: (settings: RoundSettings) => string
  SettingsFields: ComponentType<SettingsFieldsProps>
  PhoneView: ComponentType<PhoneViewProps>
  SpectatorView: ComponentType<SpectatorViewProps>
  answerField?: AnswerFieldSettings
  avatarCues?: (effect: RoundEffect) => AvatarCue[]
}

export const ROUND_TYPE_BLOCKS: Partial<Record<string, RoundTypeBlocks>> = {
  testRound,
  surveyBoard,
  posterRound,
  majorityGame,
  undercover,
}

export function roundTypeOf(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypes.find((offered) => offered.id === roundType)
}

export function nameOfRoundType(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypeOf(roundTypes, roundType)?.name ?? roundType
}
