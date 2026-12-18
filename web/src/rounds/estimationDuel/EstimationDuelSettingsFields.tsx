import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { EstimationDuelChoices, EstimationDuelSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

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

export function EstimationDuelSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { questions, pack, secondsToEstimate, points, bullseyeBonus } =
    settings as EstimationDuelSettings
  const { packs } = choices as EstimationDuelChoices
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
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasQuestions ? offered.name : `${offered.name} (keine Fragen)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <NumberField
        id={`${idPrefix}-seconds-to-estimate`}
        label="Sekunden zum Schätzen"
        min={10}
        max={120}
        value={secondsToEstimate}
        onChange={(value) => onChange({ ...settings, secondsToEstimate: value })}
      />
      <NumberField
        id={`${idPrefix}-points`}
        label="Punkte je Frage"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <NumberField
        id={`${idPrefix}-bullseye-bonus`}
        label="Bonus für einen Volltreffer"
        min={0}
        max={100}
        value={bullseyeBonus}
        onChange={(value) => onChange({ ...settings, bullseyeBonus: value })}
      />
    </div>
  )
}
