import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { BlindStopwatchSettings, StopwatchTarget } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function BlindStopwatchSettingsFields({
  settings,
  onChange,
  idPrefix,
}: SettingsFieldsProps) {
  const { rounds, target, points } = settings as BlindStopwatchSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-rounds`}
        label="Durchgänge"
        min={1}
        max={5}
        value={rounds}
        onChange={(value) => onChange({ ...settings, rounds: value })}
      />
      <SelectSetting
        id={`${idPrefix}-target`}
        label="Ziel"
        value={target}
        onChange={(value) => onChange({ ...settings, target: value as StopwatchTarget })}
      >
        <option value="TEN">10 Sekunden</option>
        <option value="CHANGING">wechselnd (7, 10 oder 15 Sekunden)</option>
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Durchgang"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
