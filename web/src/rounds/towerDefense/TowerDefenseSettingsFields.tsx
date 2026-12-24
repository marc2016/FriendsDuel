import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { TowerDefenseSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function TowerDefenseSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, fieldMode, points } = settings as TowerDefenseSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-seconds`}
        label="Spieldauer (Sekunden)"
        min={60}
        max={600}
        value={seconds}
        onChange={(value) => onChange({ ...settings, seconds: value })}
      />
      <SelectSetting
        id={`${idPrefix}-field-mode`}
        label="Spielfeld"
        value={fieldMode}
        onChange={(value) => onChange({ ...settings, fieldMode: value })}
      >
        <option value="team">Teamfeld</option>
        <option value="player">Feld je Spieler</option>
      </SelectSetting>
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
