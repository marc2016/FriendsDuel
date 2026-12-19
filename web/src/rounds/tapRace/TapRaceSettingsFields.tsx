import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { TapRaceSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'
import { MODES } from '@/rounds/tapRace/tapRaceText'

export function TapRaceSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { mode, heats, points } = settings as TapRaceSettings
  return (
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-mode`}
        label="Ablauf"
        group="Regeln"
        value={mode}
        onChange={(value) => onChange({ ...settings, mode: value })}
      >
        {MODES.map((each) => (
          <option key={each.value} value={each.value}>
            {each.name}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-heats`}
        label="Läufe"
        group="Regeln"
        min={1}
        max={5}
        value={heats}
        onChange={(value) => onChange({ ...settings, heats: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte für den Sieg"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
