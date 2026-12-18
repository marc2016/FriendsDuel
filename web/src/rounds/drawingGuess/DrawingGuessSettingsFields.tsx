import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { DrawingGuessChoices, DrawingGuessSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'picturesPerTeam', label: 'Bilder je Team', min: 1, max: 5 },
  { key: 'secondsToDraw', label: 'Sekunden zum Zeichnen', min: 30, max: 180 },
  { key: 'ownTeamSeconds', label: 'Sekunden nur fürs eigene Team', min: 0, max: 170 },
  { key: 'points', label: 'Punkte je Bild', min: 1, max: 100 },
] as const

const DIFFICULTIES = [
  { value: '', label: 'Gemischt' },
  { value: 'leicht', label: 'Leicht' },
  { value: 'mittel', label: 'Mittel' },
  { value: 'schwer', label: 'Schwer' },
]

export function DrawingGuessSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as DrawingGuessSettings
  const { packs } = (choices as DrawingGuessChoices | null) ?? { packs: [] }
  const change = (changed: Partial<DrawingGuessSettings>) => onChange({ ...current, ...changed })
  return (
    <div className="flex flex-col gap-3">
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
              {offered.hasTerms ? offered.name : `${offered.name} (keine Begriffe)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-difficulty`}>Schwierigkeit</Label>
        <NativeSelect
          id={`${idPrefix}-difficulty`}
          value={current.difficulty ?? ''}
          onChange={(event) => change({ difficulty: event.target.value || null })}
        >
          {DIFFICULTIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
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
            value={current[key]}
            onChange={(event) => change({ [key]: Number(event.target.value) })}
          />
        </div>
      ))}
    </div>
  )
}
