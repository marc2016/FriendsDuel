import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { SockHuntSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function SockHuntSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, points } = settings as SockHuntSettings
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
        label="Punkte für beide Teams zusammen"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
