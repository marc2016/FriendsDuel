import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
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
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={whoAmISettings.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasTerms ? offered.name : `${offered.name} (keine Begriffe)`}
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
          value={whoAmISettings[key]}
          onChange={(value) => onChange({ ...settings, [key]: value })}
        />
      ))}
    </SettingsGroups>
  )
}
