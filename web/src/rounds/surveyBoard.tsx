import {
  NumberSetting,
  SelectSetting,
  SwitchSetting,
  SettingsGroups,
} from '@/components/settings/fields'
import type {
  SurveyBoardChoices,
  SurveyBoardEffectUnion,
  SurveyBoardSettings,
  SurveyBoardView,
} from '@/generated/messages'
import type {
  AvatarCue,
  RoundEffect,
  RoundTypeBlocks,
  TaskPanel,
  SettingsFieldsProps,
} from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/surveyBoard/ExampleClip'
import { SurveyBoardControls } from '@/rounds/surveyBoard/SurveyBoardControls'
import { SurveyBoardPhoneView } from '@/rounds/surveyBoard/SurveyBoardPhoneView'
import { SurveyBoardSpectatorView } from '@/rounds/surveyBoard/SurveyBoardSpectatorView'

const BOARD_SIZES = [3, 4, 5, 6, 7, 8]

const TIME_LIMITS = [
  { key: 'buzzSeconds', label: 'Buzzern (Sekunden)' },
  { key: 'faceoffAnswerSeconds', label: 'Antwort im Duell (Sekunden)' },
  { key: 'turnSeconds', label: 'Zug im Teamspiel (Sekunden)' },
  { key: 'stealSeconds', label: 'Klauen (Sekunden)' },
] as const

function summary(settings: SurveyBoardSettings) {
  const questions = settings.questions === 1 ? '1 Frage' : `${settings.questions} Fragen`
  return settings.category === null
    ? `${questions} · Ganzer Katalog`
    : `${questions} aus „${settings.categoryName}“`
}

function SurveyBoardSettingsFields({ settings, onChange, idPrefix, choices }: SettingsFieldsProps) {
  const surveyBoardSettings = settings as SurveyBoardSettings
  const { questions, category, boardSize, stealEnabled } = surveyBoardSettings
  const { categories } = choices as SurveyBoardChoices
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-questions`}
        label="Zahl der Fragen"
        min={1}
        max={10}
        value={questions}
        onChange={(value) => onChange({ ...settings, questions: value })}
      />
      <SelectSetting
        id={`${idPrefix}-category`}
        label="Kategorie"
        value={category ?? ''}
        onChange={(value) => {
          const chosen = categories.find((offered) => offered.id === value)
          onChange({
            ...settings,
            category: chosen?.id ?? null,
            categoryName: chosen?.name ?? null,
          })
        }}
      >
        <option value="">Ganzer Katalog</option>
        {categories.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.name}
          </option>
        ))}
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-board-size`}
        label="Antworten auf dem Brett"
        value={boardSize ?? ''}
        onChange={(value) =>
          onChange({
            ...settings,
            boardSize: value === '' ? null : Number(value),
          })
        }
      >
        <option value="">Alle</option>
        {BOARD_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </SelectSetting>
      {TIME_LIMITS.map(({ key, label }) => (
        <NumberSetting
          key={key}
          id={`${idPrefix}-${key}`}
          label={label}
          min={5}
          max={300}
          value={surveyBoardSettings[key]}
          onChange={(value) => onChange({ ...settings, [key]: value })}
        />
      ))}
      <SwitchSetting
        id={`${idPrefix}-steal-enabled`}
        label="Klauen erlaubt"
        checked={stealEnabled}
        onChange={(checked) => onChange({ ...settings, stealEnabled: checked })}
      />
    </SettingsGroups>
  )
}

// A failed steal is no strike: the pot goes back to the control team, and its points already make
// the stealing team sad.
function avatarCues(effect: RoundEffect): AvatarCue[] {
  const boardEffect = effect as SurveyBoardEffectUnion
  return boardEffect.type === 'struck' ? [{ mood: 'shocked', team: boardEffect.team }] : []
}

const taskPanel: TaskPanel = {
  onTelevision: (content) => {
    const { phase, questionCount } = content as SurveyBoardView
    return questionCount > 0 && phase !== 'REVEAL' && phase !== 'DONE'
  },
  progress: (content) => {
    const { questionNumber, questionCount } = content as SurveyBoardView
    return questionCount === 0 ? undefined : `Frage ${questionNumber} von ${questionCount}`
  },
  Choices: SurveyBoardControls,
}

function applauds(effect: RoundEffect) {
  const shown = effect as SurveyBoardEffectUnion
  return (
    shown.type === 'potWon' ||
    shown.type === 'answerAccepted' ||
    (shown.type === 'revealed' && shown.scored)
  )
}

export const surveyBoard: RoundTypeBlocks = {
  summary: (settings) => summary(settings as SurveyBoardSettings),
  SettingsFields: SurveyBoardSettingsFields,
  spokenAnswers: true,
  PhoneView: SurveyBoardPhoneView,
  answerField: { placeholder: 'Antwort eingeben', maxLength: 80 },
  taskPanel,
  camera: 'wide',
  SpectatorView: SurveyBoardSpectatorView,
  ExampleClip,
  avatarCues,
  applauds,
}
