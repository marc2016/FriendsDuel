import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { WordRoundChoices, WordRoundSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function WordRoundSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { turns, categories, pack, secondsToWrite, secondsToCheck } = settings as WordRoundSettings
  const { packs } = choices as WordRoundChoices
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-turns`}
        label="Zahl der Durchgänge"
        min={1}
        max={5}
        value={turns}
        onChange={(value) => onChange({ ...settings, turns: value })}
      />
      <NumberSetting
        id={`${idPrefix}-categories`}
        label="Zahl der Kategorien"
        min={3}
        max={6}
        value={categories}
        onChange={(value) => onChange({ ...settings, categories: value })}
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
            {offered.hasCategories ? offered.name : `${offered.name} (keine Kategorien)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-write`}
        label="Sekunden zum Schreiben"
        min={30}
        max={300}
        value={secondsToWrite}
        onChange={(value) => onChange({ ...settings, secondsToWrite: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-to-check`}
        label="Sekunden zum Prüfen"
        min={15}
        max={120}
        value={secondsToCheck}
        onChange={(value) => onChange({ ...settings, secondsToCheck: value })}
      />
    </SettingsGroups>
  )
}
