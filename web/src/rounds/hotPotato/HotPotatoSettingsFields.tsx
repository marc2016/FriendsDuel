import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { HotPotatoSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function HotPotatoSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { passes, points } = settings as HotPotatoSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-passes`}
        label="Durchgänge"
        group="Regeln"
        min={1}
        max={5}
        value={passes}
        onChange={(value) => onChange({ ...settings, passes: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Platzer"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
