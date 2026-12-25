import {
  NumberSetting,
  SelectSetting,
  SettingsGroups,
  SwitchSetting,
} from '@/components/settings/fields'
import type { MapPinChoices, MapPinSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function MapPinSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { places, pack, secondsToPin, points, bullseyeBonus, showStates } =
    settings as MapPinSettings
  const { packs } = choices as MapPinChoices
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-places`}
        label="Zahl der Orte"
        min={1}
        max={10}
        value={places}
        onChange={(value) => onChange({ ...settings, places: value })}
      />
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasPlaces ? offered.name : `${offered.name} (keine Orte)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-pin`}
        label="Sekunden je Ort"
        min={10}
        max={120}
        value={secondsToPin}
        onChange={(value) => onChange({ ...settings, secondsToPin: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Ort"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <NumberSetting
        id={`${idPrefix}-bullseye-bonus`}
        label="Bonus für einen Volltreffer"
        min={0}
        max={100}
        value={bullseyeBonus}
        onChange={(value) => onChange({ ...settings, bullseyeBonus: value })}
      />
      <SwitchSetting
        id={`${idPrefix}-show-states`}
        label="Bundesländer zeigen"
        checked={showStates}
        onChange={(value) => onChange({ ...settings, showStates: value })}
      />
    </SettingsGroups>
  )
}
