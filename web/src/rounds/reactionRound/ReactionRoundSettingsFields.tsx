import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { ReactionRoundSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function ReactionRoundSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { heats, points } = settings as ReactionRoundSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-heats`}
        label="Durchgänge"
        min={1}
        max={10}
        value={heats}
        onChange={(value) => onChange({ ...settings, heats: value })}
      />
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
