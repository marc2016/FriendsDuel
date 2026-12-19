import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { StackingTowerSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function StackingTowerSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, points, perfectBonus } = settings as StackingTowerSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-seconds`}
        label="Bauzeit (Sekunden)"
        group="Regeln"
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
      <NumberSetting
        id={`${idPrefix}-bonus`}
        label="Bonus je perfektem Stein"
        min={0}
        max={20}
        value={perfectBonus}
        onChange={(value) => onChange({ ...settings, perfectBonus: value })}
      />
    </SettingsGroups>
  )
}
