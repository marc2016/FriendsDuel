import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { IslandDuelSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function IslandDuelSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { rounds, target, secondsToBuild, points } = settings as IslandDuelSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-rounds`}
        label="Höchstens so viele Runden"
        min={4}
        max={25}
        value={rounds}
        onChange={(value) => onChange({ ...settings, rounds: value })}
      />
      <NumberSetting
        id={`${idPrefix}-target`}
        label="Siegpunkte zum Gewinnen"
        min={5}
        max={20}
        value={target}
        onChange={(value) => onChange({ ...settings, target: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-to-build`}
        label="Bauzeit je Runde (Sekunden)"
        group="Zeiten"
        min={15}
        max={120}
        value={secondsToBuild}
        onChange={(value) => onChange({ ...settings, secondsToBuild: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte für den Sieg"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
    </SettingsGroups>
  )
}
