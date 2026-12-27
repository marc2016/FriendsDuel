import { NumberSetting, SettingsGroups } from '@/components/settings/fields'
import type { IslandDuelSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function IslandDuelSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { rounds, pointsToWin, secondsToBuild, points } = settings as IslandDuelSettings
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
        id={`${idPrefix}-pointsToWin`}
        label="Siegpunkte zum Gewinnen"
        min={5}
        max={20}
        value={pointsToWin}
        onChange={(value) => onChange({ ...settings, pointsToWin: value })}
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
