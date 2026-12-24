import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { MuseumNightSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function MuseumNightSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { halfSeconds, points } = settings as MuseumNightSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-half-seconds`}
        label="Zeit je Hälfte (Sekunden)"
        min={30}
        max={180}
        value={halfSeconds}
        onChange={(value) => onChange({ ...settings, halfSeconds: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Hälfte"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
