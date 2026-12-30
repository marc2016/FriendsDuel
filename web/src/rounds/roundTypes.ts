import type { Tone } from '@/sound/SoundBoard'
import type { ComponentType } from 'react'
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
import { hideAndSeek } from '@/rounds/hideAndSeek/hideAndSeek'
import { alienAlarm } from '@/rounds/alienAlarm/alienAlarm'
import { snowballFight } from '@/rounds/snowballFight/snowballFight'
import { sockHunt } from '@/rounds/sockHunt/sockHunt'
import { sameWavelength } from '@/rounds/sameWavelength/sameWavelength'
import { pixelRace } from '@/rounds/pixelRace/pixelRace'
import { museumNight } from '@/rounds/museumNight/museumNight'
import { cardGolf } from '@/rounds/cardGolf/cardGolf'
import { mapPin } from '@/rounds/mapPin/mapPin'
import { islandDuel } from '@/rounds/islandDuel/islandDuel'
import { hotPotato } from '@/rounds/hotPotato/hotPotato'
import { countryOutlines } from '@/rounds/countryOutlines/countryOutlines'
import { confettiBomb } from '@/rounds/confettiBomb/confettiBomb'
import { pictureWhispers } from '@/rounds/pictureWhispers/pictureWhispers'
import { timeline } from '@/rounds/timeline/timeline'
import { quizCake } from '@/rounds/quizCake/quizCake'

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
   * phone view needs the room of the teams, so that they step aside. Games where the
   * players take turns have no lamps: the light strip names who is at turn instead.
   */
  finished?: (content: RoundContent) => Record<string, boolean> | null | undefined
  /**
   * What stands above the head of a player on a large screen, by nickname, and who has dropped out
   * and turns grey (issue 207). A long text needs `roomAboveHeads`.
   */
  figures?: (
    content: RoundContent,
    players: { nickname: string; team: Team }[],
  ) => FigureNotes | undefined
  /**
   * Whether the phone view now leaves out what a television shows as well, such as the question
   * (issue 224); it asks `useOnTelevision`. Without this, a phone always shows the whole wall.
   */
  onTelevision?: (content: RoundContent) => boolean
  /** The controls of the round bring their own field for `ANSWER`, so the platform shows none. */
  ownAnswerField?: (content: RoundContent) => boolean
  /**
   * 'close' puts the teams left and right of the wall, for a game with a playing field or a picture;
   * by default they stand at their desks below it. Its phone view hands its controls to `InBar`.
   */
  camera?: StudioCamera
  /**
   * In the 3D show, on the own screen: the page keeps its texts and buttons on the wall, and Godot
   * draws only what lies in the element with `data-stage-spot="field"`. Buttons on the field stay
   * visible. While there is no such element, the page draws everything on the wall.
   */
  pageAroundField?: boolean
  /** The controls the phone view leaves to the bar at the bottom of a large screen. */
  Choices?: ComponentType<ChoicesProps>
}

export type FigureNote = { says?: string; out?: boolean }
export type FigureNotes = Record<string, FigureNote>

export type ChoicesProps = {
  content: RoundContent
  allowedActions: RoundAction[]
  act: Act
  problem?: string
}

export type StudioCamera = 'wide' | 'close'

export type RoundTypeBlocks = {
  summary: (settings: RoundSettings) => string
  SettingsFields: ComponentType<SettingsFieldsProps>
  PhoneView: ComponentType<PhoneViewProps>
  SpectatorView: ComponentType<SpectatorViewProps>
  /** The game played with fixed example data in a short loop, for its announcement. */
  ExampleClip: ComponentType
  answerField?: AnswerFieldSettings
  /** Players answer in the field of the platform with words they may also speak. */
  spokenAnswers?: boolean
  taskPanel?: TaskPanel
  avatarCues?: (effect: RoundEffect) => AvatarCue[]
  /** Whether the audience of the studio applauds, such as for points in a question. */
  applauds?: (effect: RoundEffect) => boolean
  /**
   * Whether the audience says "Oooh", such as for a wrong answer; by default when somebody is shocked
   * or both teams are sad.
   */
  oohs?: (effect: RoundEffect) => boolean
  /** Whether thinking bots sit out a round with these settings although they know the game. */
  thinkingBotsSitOut?: (settings: RoundSettings) => boolean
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
  hideAndSeek,
  alienAlarm,
  sockHunt,
  snowballFight,
  cardGolf,
  sameWavelength,
  confettiBomb,
  pixelRace,
  museumNight,
  pictureWhispers,
  timeline,
  mapPin,
  countryOutlines,
  islandDuel,
  quizCake,
}

export function roundTypeOf(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypes.find((offered) => offered.id === roundType)
}

export function nameOfRoundType(roundTypes: RoundTypeView[], roundType: string) {
  return roundTypeOf(roundTypes, roundType)?.name ?? roundType
}
