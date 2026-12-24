import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { ConfettiBombSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function ConfettiBombSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { minutes, modules, points } = settings as ConfettiBombSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-minutes`}
        label="Zeit in Minuten"
        group="Zeiten"
        min={2}
        max={10}
        value={minutes}
        onChange={(value) => onChange({ ...settings, minutes: value })}
      />
      <NumberSetting
        id={`${idPrefix}-modules`}
        label="Module"
        group="Regeln"
        min={1}
        max={8}
        value={modules}
        onChange={(value) => onChange({ ...settings, modules: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Modul"
        hint="Für beide Teams gleich"
        group="Regeln"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
