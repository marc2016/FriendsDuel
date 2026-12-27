import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { CardGolfSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function CardGolfSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { holes, secondsPerHole, points } = settings as CardGolfSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-holes`}
        label="Zahl der Löcher"
        min={1}
        max={9}
        value={holes}
        onChange={(value) => onChange({ ...settings, holes: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-per-hole`}
        label="Sekunden je Loch"
        min={30}
        max={180}
        value={secondsPerHole}
        onChange={(value) => onChange({ ...settings, secondsPerHole: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Loch"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
