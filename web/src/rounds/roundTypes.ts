import type { Tone } from '@/sound/SoundBoard'
import type { ComponentType, ReactNode } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import type {
  PlaylistEntryView,
  RoundAction,
  RoundEffectOccurred,
  RoundTypeView,
  RoundView,
  Team,
  TeamView,
} from '@/generated/messages'
import { testRound } from '@/rounds/testRound'
import { posterRound } from '@/rounds/posterRound'
import { surveyBoard } from '@/rounds/surveyBoard'
import { majorityGame } from '@/rounds/majorityGame/majorityGame'
import { wordRound } from '@/rounds/wordRound/wordRound'
import { estimationDuel } from '@/rounds/estimationDuel/estimationDuel'
import { whoAmI } from '@/rounds/whoAmI/whoAmI'
import { undercover } from '@/rounds/undercover/undercover'
import { musicQuiz } from '@/rounds/musicQuiz/musicQuiz'
import { pictureZoom } from '@/rounds/pictureZoom/pictureZoom'
import { blindStopwatch } from '@/rounds/blindStopwatch/blindStopwatch'
import { colourSequence } from '@/rounds/colourSequence/colourSequence'
import { reactionRound } from '@/rounds/reactionRound/reactionRound'
import { stackingTower } from '@/rounds/stackingTower/stackingTower'
import { towerDefense } from '@/rounds/towerDefense/towerDefense'
import { taboo } from '@/rounds/taboo/taboo'
import { bluffGame } from '@/rounds/bluffGame/bluffGame'
import { drawingGuess } from '@/rounds/drawingGuess/drawingGuess'
import { tapRace } from '@/rounds/tapRace/tapRace'
import { pixelSnakes } from '@/rounds/pixelSnakes/pixelSnakes'
import { hotPotato } from '@/rounds/hotPotato/hotPotato'

export type RoundSettings = NonNullable<PlaylistEntryView['settings']>

export type SettingsFieldsProps = {
  settings: RoundSettings
  onChange: (settings: RoundSettings) => void
  idPrefix: string
  choices: RoundTypeView['settingsChoices']
}

export type RoundContent = RoundView['content']

/** `durationMillis` is a duration the device measured itself, such as a reaction time. */
export type Act = (
  action: RoundAction,
  input?: { text?: string; choice?: number; durationMillis?: number },
) => void

/**
 * When the round's signal is due, in this device's time (as `Date.now()`), from the round type's
 * `signalAt`; `null` without a signal and while the game is paused.
 */
export type SignalAt = number | null

export type PhoneViewProps = {
  content: RoundContent
  allowedActions: RoundAction[]
  act: Act
  problem?: string
  signalAt?: SignalAt
  /** The players with their figures; `self` marks the player of this device. */
  teams?: TeamView[]
  /** Only for a round with a `taskPanel`: the running time, to be placed while no teams are shown. */
  timer?: ReactNode
}

export type SpectatorViewProps = {
  content: RoundContent
  signalAt?: SignalAt
}

export type RoundEffect = RoundEffectOccurred['effect']

export type AvatarCue = {
  mood: Extract<AvatarMood, 'shocked' | 'sad'>
  team?: Team
  player?: string
}

export type AnswerFieldSettings = {
  placeholder: string
  /** In a number field: the most digits, without the points between them. */
  maxLength: number
  /** 'number' asks for a number field: digit keyboard, points between thousands while typing. */
  kind?: 'text' | 'number'
}

export const DEFAULT_ANSWER_FIELD: AnswerFieldSettings = {
  placeholder: 'Antwort eingeben',
  maxLength: 200,
}

/**
 * The own screen of a round in the studio: the phone view fills the wall with the task, and the
 * platform sets the time below it, the teams at their desks and the answer field (issues 206, 212).
 */
export type TaskPanel = {
  /** Stands beside the number of the round, such as "Frage 2 von 5". */
  progress?: (content: RoundContent) => string | undefined
  /** The unit shown inside the answer field. */
  unit?: (content: RoundContent) => string | undefined
  /**
   * Whether each player who takes part is done, shown by the lamp beside the figure. `null` while the
   * phone view shows the figures itself, so that the teams below step aside.
   */
  finished: (content: RoundContent) => Record<string, boolean> | null
  /** What the player chooses from, for the bar at the bottom of a large screen. */
  Choices?: ComponentType<ChoicesProps>
}

export type ChoicesProps = { content: RoundContent; allowedActions: RoundAction[]; act: Act }

export type StudioCamera = 'wide' | 'close'

export type RoundTypeBlocks = {
  summary: (settings: RoundSettings) => string
  SettingsFields: ComponentType<SettingsFieldsProps>
  PhoneView: ComponentType<PhoneViewProps>
  SpectatorView: ComponentType<SpectatorViewProps>
  /** The game played with fixed example data in a short loop, for its announcement. */
  ExampleClip: ComponentType
  answerField?: AnswerFieldSettings
  taskPanel?: TaskPanel
  avatarCues?: (effect: RoundEffect) => AvatarCue[]
  /** The phone view brings its own button for `BUZZ`, so the platform shows no buzzer. */
  ownBuzzer?: boolean
  /**
   * Where the studio camera stands on the TV during the round: 'wide' shows a broad wall above both
   * teams at their desks, for games of question and answer; 'close' (the default) a tall wall with
   * the teams at its sides, for games with a playing field or a picture.
   */
  camera?: StudioCamera | ((content: RoundContent) => StudioCamera)
  /** Tones the main screen plays for an effect of the round; phones stay silent. */
  sounds?: (effect: RoundEffect) => Tone[] | undefined
}

/** The signal of a round in this device's time, from the server time of the view. */
export function signalOnDevice(round: RoundView, serverClockOffset: number): SignalAt {
  return round.signalAt === null ? null : round.signalAt - serverClockOffset
}

export const ROUND_TYPE_BLOCKS: Partial<Record<string, RoundTypeBlocks>> = {
  testRound,
  surveyBoard,
  posterRound,
  majorityGame,
  wordRound,
  estimationDuel,
  whoAmI,
  undercover,
  musicQuiz,
  pictureZoom,
  reactionRound,
  blindStopwatch,
  colourSequence,
  stackingTower,
  towerDefense,
  taboo,
  bluffGame,
  drawingGuess,
  tapRace,
  pixelSnakes,
  hotPotato,
}

export function roundTypeOf(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypes.find((offered) => offered.id === roundType)
}

export function nameOfRoundType(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypeOf(roundTypes, roundType)?.name ?? roundType
}
