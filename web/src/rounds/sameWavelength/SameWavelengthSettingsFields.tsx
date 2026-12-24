import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { SameWavelengthChoices, SameWavelengthSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'turnsPerTeam', label: 'Durchgänge je Team', min: 1, max: 6 },
  { key: 'secondsForHint', label: 'Sekunden für den Hinweis', min: 15, max: 120 },
  { key: 'secondsToAdjust', label: 'Sekunden zum Einstellen', min: 15, max: 120 },
] as const

export function SameWavelengthSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as SameWavelengthSettings
  const { packs } = (choices as SameWavelengthChoices | null) ?? { packs: [] }
  const change = (changed: Partial<SameWavelengthSettings>) => onChange({ ...current, ...changed })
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
            {offered.hasScales ? offered.name : `${offered.name} (keine Skalen)`}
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
