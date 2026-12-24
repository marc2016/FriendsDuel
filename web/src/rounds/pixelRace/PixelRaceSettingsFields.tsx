import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { PixelRaceSettings, TrackId } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'
import { TRACK_NAMES } from './pixelRaceText'

const BY_CHANCE = 'CHANCE'

export function PixelRaceSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { laps, track } = settings as PixelRaceSettings
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-laps`}
        label="Rennrunden"
        min={1}
        max={10}
        value={laps}
        onChange={(value) => onChange({ ...settings, laps: value })}
      />
      <SelectSetting
        id={`${idPrefix}-track`}
        label="Strecke"
        value={track ?? BY_CHANCE}
        onChange={(value) =>
          onChange({ ...settings, track: value === BY_CHANCE ? null : (value as TrackId) })
        }
      >
        <option value={BY_CHANCE}>Zufall</option>
        {Object.entries(TRACK_NAMES).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectSetting>
    </SettingsGroups>
  )
}
