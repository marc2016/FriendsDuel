import { NumberSetting, SettingsGroups, SwitchSetting } from '@/components/settings/fields'
import type { ColourSequenceSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function ColourSequenceSettingsFields({
  settings,
  onChange,
  idPrefix,
}: SettingsFieldsProps) {
  const { startLength, maxLength, points, showOnPhones } = settings as ColourSequenceSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-start`}
        label="Startlänge"
        group="Regeln"
        min={2}
        max={6}
        value={startLength}
        onChange={(value) => onChange({ ...settings, startLength: value })}
      />
      <NumberSetting
        id={`${idPrefix}-max`}
        label="Höchstlänge"
        group="Regeln"
        min={startLength}
        max={20}
        value={maxLength}
        onChange={(value) => onChange({ ...settings, maxLength: value })}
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
        id={`${idPrefix}-phones`}
        label="Folge auch auf den Handys"
        checked={showOnPhones}
        onChange={(value) => onChange({ ...settings, showOnPhones: value })}
      />
    </SettingsGroups>
  )
}
