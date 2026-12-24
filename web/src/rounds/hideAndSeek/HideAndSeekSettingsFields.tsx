import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { HideAndSeekSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function HideAndSeekSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { hideSeconds, seekSeconds, points } = settings as HideAndSeekSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-hide-seconds`}
        label="Verstecken (Sekunden)"
        group="Zeiten"
        min={15}
        max={60}
        value={hideSeconds}
        onChange={(value) => onChange({ ...settings, hideSeconds: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seek-seconds`}
        label="Suchen (Sekunden)"
        group="Zeiten"
        min={30}
        max={180}
        value={seekSeconds}
        onChange={(value) => onChange({ ...settings, seekSeconds: value })}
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
