import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { PixelSnakesSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function PixelSnakesSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, points, bonus } = settings as PixelSnakesSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-seconds`}
        label="Spieldauer (Sekunden)"
        group="Regeln"
        min={60}
        max={180}
        value={seconds}
        onChange={(value) => onChange({ ...settings, seconds: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte für das längere Team"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <NumberSetting
        id={`${idPrefix}-bonus`}
        label="Bonus für die längste Schlange"
        min={0}
        max={50}
        value={bonus}
        onChange={(value) => onChange({ ...settings, bonus: value })}
      />
    </SettingsGroups>
  )
}
