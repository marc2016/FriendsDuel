import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { PictureWhispersChoices, PictureWhispersSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

const NUMBERS = [
  { key: 'secondsToDraw', label: 'Sekunden zum Zeichnen', min: 30, max: 120 },
  { key: 'secondsToDescribe', label: 'Sekunden zum Beschreiben', min: 15, max: 90 },
  { key: 'pointsPerVote', label: 'Punkte je Stimme', min: 1, max: 10 },
] as const

export function PictureWhispersSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as PictureWhispersSettings
  const { packs } = choices as PictureWhispersChoices
  return (
    <SettingsGroups>
      <p className="text-sm text-muted-foreground">Geht ab 4 Spielern.</p>
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={current.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...current, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasSentences ? offered.name : `${offered.name} (keine Sätze)`}
          </option>
        ))}
      </SelectSetting>
      {NUMBERS.map(({ key, label, min, max }) => (
        <NumberSetting
          key={key}
          id={`${idPrefix}-${key}`}
          label={label}
          min={min}
          max={max}
          value={current[key]}
          onChange={(value) => onChange({ ...current, [key]: value })}
        />
      ))}
    </SettingsGroups>
  )
}
