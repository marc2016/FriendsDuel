import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { UndercoverChoices, UndercoverSettings } from '@/generated/messages'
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

export function UndercoverSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as UndercoverSettings
  const { packs } = choices as UndercoverChoices
  const change = (changed: Partial<UndercoverSettings>) => onChange({ ...current, ...changed })
  return (
    <div className="flex flex-col gap-3">
      <NumberField
        id={`${idPrefix}-pairs`}
        label="Zahl der Wortpaare"
        min={1}
        max={5}
        value={current.pairs}
        onChange={(pairs) => change({ pairs })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={current.pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            change({ pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasPairs ? offered.name : `${offered.name} (keine Paare)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <NumberField
        id={`${idPrefix}-clue-rounds`}
        label="Hinweisrunden"
        min={1}
        max={3}
        value={current.clueRounds}
        onChange={(clueRounds) => change({ clueRounds })}
      />
      <NumberField
        id={`${idPrefix}-seconds-per-clue`}
        label="Sekunden je Hinweis"
        min={10}
        max={90}
        value={current.secondsPerClue}
        onChange={(secondsPerClue) => change({ secondsPerClue })}
      />
      <NumberField
        id={`${idPrefix}-seconds-to-vote`}
        label="Sekunden zum Abstimmen"
        min={15}
        max={120}
        value={current.secondsToVote}
        onChange={(secondsToVote) => change({ secondsToVote })}
      />
      <NumberField
        id={`${idPrefix}-points`}
        label="Punkte je Wortpaar"
        min={1}
        max={100}
        value={current.points}
        onChange={(points) => change({ points })}
      />
    </div>
  )
}
