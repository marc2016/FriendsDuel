import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { WordRoundChoices, WordRoundSettings } from '@/generated/messages'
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

export function WordRoundSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { turns, categories, pack, secondsToWrite, secondsToCheck } = settings as WordRoundSettings
  const { packs } = choices as WordRoundChoices
  return (
    <div className="flex flex-col gap-3">
      <NumberField
        id={`${idPrefix}-turns`}
        label="Zahl der Durchgänge"
        min={1}
        max={5}
        value={turns}
        onChange={(value) => onChange({ ...settings, turns: value })}
      />
      <NumberField
        id={`${idPrefix}-categories`}
        label="Zahl der Kategorien"
        min={3}
        max={6}
        value={categories}
        onChange={(value) => onChange({ ...settings, categories: value })}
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
              {offered.hasCategories ? offered.name : `${offered.name} (keine Kategorien)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <NumberField
        id={`${idPrefix}-seconds-to-write`}
        label="Sekunden zum Schreiben"
        min={30}
        max={300}
        value={secondsToWrite}
        onChange={(value) => onChange({ ...settings, secondsToWrite: value })}
      />
      <NumberField
        id={`${idPrefix}-seconds-to-check`}
        label="Sekunden zum Prüfen"
        min={15}
        max={120}
        value={secondsToCheck}
        onChange={(value) => onChange({ ...settings, secondsToCheck: value })}
      />
    </div>
  )
}
