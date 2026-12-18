import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { TabooChoices, TabooExplaining, TabooSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'turnsPerTeam', label: 'Züge je Team', min: 1, max: 5 },
  { key: 'secondsPerTurn', label: 'Sekunden je Zug', min: 30, max: 180 },
  { key: 'pointsPerTerm', label: 'Punkte je Begriff', min: 1, max: 50 },
] as const

export function TabooSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const tabooSettings = settings as TabooSettings
  const { packs } = choices as TabooChoices
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-explaining`}>Erklären</Label>
        <NativeSelect
          id={`${idPrefix}-explaining`}
          value={tabooSettings.explaining}
          onChange={(event) =>
            onChange({ ...settings, explaining: event.target.value as TabooExplaining })
          }
        >
          <option value="SPOKEN">Gesprochen (am Tisch oder im Anruf)</option>
          <option value="TYPED">Getippt (online ohne Anruf)</option>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={tabooSettings.pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasCards ? offered.name : `${offered.name} (keine Karten)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      {NUMBERS.map(({ key, label, min, max }) => (
        <div key={key} className="flex flex-col gap-2">
          <Label htmlFor={`${idPrefix}-${key}`}>{label}</Label>
          <Input
            id={`${idPrefix}-${key}`}
            type="number"
            min={min}
            max={max}
            value={tabooSettings[key]}
            onChange={(event) => onChange({ ...settings, [key]: Number(event.target.value) })}
          />
        </div>
      ))}
    </div>
  )
}
