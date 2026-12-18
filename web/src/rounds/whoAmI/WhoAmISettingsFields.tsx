import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { WhoAmIChoices, WhoAmISettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'questionsPerPlayer', label: 'Fragen je Spieler', min: 2, max: 15 },
  { key: 'secondsPerTurn', label: 'Sekunden je Zug', min: 20, max: 180 },
  { key: 'secondsToVote', label: 'Sekunden je Abstimmung', min: 10, max: 60 },
  { key: 'maxMinutes', label: 'Höchstdauer (Minuten)', min: 5, max: 60 },
  { key: 'basePoints', label: 'Grundpunkte', min: 0, max: 50 },
  { key: 'pointsPerSpareQuestion', label: 'Punkte je übrige Frage', min: 0, max: 20 },
] as const

export function WhoAmISettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const whoAmISettings = settings as WhoAmISettings
  const { packs } = choices as WhoAmIChoices
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={whoAmISettings.pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasTerms ? offered.name : `${offered.name} (keine Begriffe)`}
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
            value={whoAmISettings[key]}
            onChange={(event) => onChange({ ...settings, [key]: Number(event.target.value) })}
          />
        </div>
      ))}
    </div>
  )
}
