import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type {
  SurveyBoardChoices,
  SurveyBoardEffectUnion,
  SurveyBoardSettings,
} from '@/generated/messages'
import type {
  AvatarCue,
  RoundEffect,
  RoundTypeBlocks,
  SettingsFieldsProps,
} from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/surveyBoard/ExampleClip'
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

type NumberFieldProps = {
  id: string
  label: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

function NumberField({ id, label, min, max, value, onChange }: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

function SurveyBoardSettingsFields({ settings, onChange, idPrefix, choices }: SettingsFieldsProps) {
  const surveyBoardSettings = settings as SurveyBoardSettings
  const { questions, category, boardSize, stealEnabled } = surveyBoardSettings
  const { categories } = choices as SurveyBoardChoices
  return (
    <div className="flex flex-col gap-3">
      <NumberField
        id={`${idPrefix}-questions`}
        label="Zahl der Fragen"
        min={1}
        max={10}
        value={questions}
        onChange={(value) => onChange({ ...settings, questions: value })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-category`}>Kategorie</Label>
        <NativeSelect
          id={`${idPrefix}-category`}
          value={category ?? ''}
          onChange={(event) => {
            const chosen = categories.find((offered) => offered.id === event.target.value)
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
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-board-size`}>Antworten auf dem Brett</Label>
        <NativeSelect
          id={`${idPrefix}-board-size`}
          value={boardSize ?? ''}
          onChange={(event) =>
            onChange({
              ...settings,
              boardSize: event.target.value === '' ? null : Number(event.target.value),
            })
          }
        >
          <option value="">Alle</option>
          {BOARD_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </NativeSelect>
      </div>
      {TIME_LIMITS.map(({ key, label }) => (
        <NumberField
          key={key}
          id={`${idPrefix}-${key}`}
          label={label}
          min={5}
          max={300}
          value={surveyBoardSettings[key]}
          onChange={(value) => onChange({ ...settings, [key]: value })}
        />
      ))}
      <div className="flex items-center gap-2">
        <input
          id={`${idPrefix}-steal-enabled`}
          type="checkbox"
          className="size-5 accent-primary"
          checked={stealEnabled}
          onChange={(event) => onChange({ ...settings, stealEnabled: event.target.checked })}
        />
        <Label htmlFor={`${idPrefix}-steal-enabled`}>Klauen erlaubt</Label>
      </div>
    </div>
  )
}

// A failed steal is no strike: the pot goes back to the control team, and its points already make
// the stealing team sad.
function avatarCues(effect: RoundEffect): AvatarCue[] {
  const boardEffect = effect as SurveyBoardEffectUnion
  return boardEffect.type === 'struck' ? [{ mood: 'shocked', team: boardEffect.team }] : []
}

export const surveyBoard: RoundTypeBlocks = {
  summary: (settings) => summary(settings as SurveyBoardSettings),
  SettingsFields: SurveyBoardSettingsFields,
  PhoneView: SurveyBoardPhoneView,
  answerField: { placeholder: 'Antwort eingeben', maxLength: 80 },
  SpectatorView: SurveyBoardSpectatorView,
  ExampleClip,
  avatarCues,
}
