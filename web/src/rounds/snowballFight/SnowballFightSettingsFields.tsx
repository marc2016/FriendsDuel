import { NumberSetting, SettingsGroups, SwitchSetting } from '@/components/settings/fields'
import type { SnowballFightSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function SnowballFightSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, points, giants } = settings as SnowballFightSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-seconds`}
        label="Zeit (Sekunden)"
        group="Zeiten"
        min={30}
        max={180}
        value={seconds}
        onChange={(value) => onChange({ ...settings, seconds: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte für den Sieg"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <SwitchSetting
        id={`${idPrefix}-giants`}
        label="Riesenschneebälle an Ballons"
        checked={giants}
        onChange={(value) => onChange({ ...settings, giants: value })}
      />
    </SettingsGroups>
  )
}
