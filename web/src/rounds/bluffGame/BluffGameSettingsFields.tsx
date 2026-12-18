import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { BluffGameChoices, BluffGameSettings } from '@/generated/messages'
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

export function BluffGameSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { questions, pack, secondsToBluff, secondsToVote, pointsForTruth, pointsPerFooled } =
    settings as BluffGameSettings
  const { packs } = choices as BluffGameChoices
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">Am meisten Spaß ab 3 Spielern.</p>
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
        id={`${idPrefix}-seconds-to-bluff`}
        label="Sekunden zum Bluffen"
        min={20}
        max={180}
        value={secondsToBluff}
        onChange={(value) => onChange({ ...settings, secondsToBluff: value })}
      />
      <NumberField
        id={`${idPrefix}-seconds-to-vote`}
        label="Sekunden zum Abstimmen"
        min={10}
        max={90}
        value={secondsToVote}
        onChange={(value) => onChange({ ...settings, secondsToVote: value })}
      />
      <NumberField
        id={`${idPrefix}-points-for-truth`}
        label="Punkte für die Wahrheit"
        min={1}
        max={100}
        value={pointsForTruth}
        onChange={(value) => onChange({ ...settings, pointsForTruth: value })}
      />
      <NumberField
        id={`${idPrefix}-points-per-fooled`}
        label="Punkte je hereingelegtem Spieler"
        min={1}
        max={100}
        value={pointsPerFooled}
        onChange={(value) => onChange({ ...settings, pointsPerFooled: value })}
      />
    </div>
  )
}
