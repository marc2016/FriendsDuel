import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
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
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-explaining`}
        label="Erklären"
        value={tabooSettings.explaining}
        onChange={(value) => onChange({ ...settings, explaining: value as TabooExplaining })}
      >
        <option value="SPOKEN">Gesprochen (am Tisch oder im Anruf)</option>
        <option value="TYPED">Getippt (online ohne Anruf, mit KI-Bots)</option>
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={tabooSettings.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasCards ? offered.name : `${offered.name} (keine Karten)`}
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
          value={tabooSettings[key]}
          onChange={(value) => onChange({ ...settings, [key]: value })}
        />
      ))}
    </SettingsGroups>
  )
}
