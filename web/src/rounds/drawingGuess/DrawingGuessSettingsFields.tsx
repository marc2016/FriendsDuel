import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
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
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={current.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          change({ pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasTerms ? offered.name : `${offered.name} (keine Begriffe)`}
          </option>
        ))}
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-difficulty`}
        label="Schwierigkeit"
        value={current.difficulty ?? ''}
        onChange={(value) => change({ difficulty: value || null })}
      >
        {DIFFICULTIES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectSetting>
      {NUMBERS.map(({ key, label, min, max }) => (
        <NumberSetting
          key={key}
          id={`${idPrefix}-${key}`}
          label={label}
          min={min}
          max={max}
          value={current[key]}
          onChange={(value) => change({ [key]: value })}
        />
      ))}
    </SettingsGroups>
  )
}
