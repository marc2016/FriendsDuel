import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { CountryOutlinesChoices, CountryOutlinesSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'outlines', label: 'Umrisse', min: 1, max: 15 },
  { key: 'secondsPerHint', label: 'Sekunden je Hinweis', min: 5, max: 30 },
] as const

export function CountryOutlinesSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as CountryOutlinesSettings
  const { packs } = (choices as CountryOutlinesChoices | null) ?? { packs: [] }
  const change = (changed: Partial<CountryOutlinesSettings>) => onChange({ ...current, ...changed })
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
            {offered.hasOutlines ? offered.name : `${offered.name} (keine Umrisse)`}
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
