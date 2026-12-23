import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type {
  MusicQuizAnswers,
  MusicQuizChoices,
  MusicQuizSettings,
  MusicQuizSound,
} from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function MusicQuizSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const entry = settings as MusicQuizSettings
  const { packs } = choices as MusicQuizChoices
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-songs`}
        label="Zahl der Lieder"
        min={1}
        max={10}
        value={entry.songs}
        onChange={(value) => onChange({ ...entry, songs: value })}
      />
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={entry.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...entry, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasSongs ? offered.name : `${offered.name} (keine Lieder)`}
          </option>
        ))}
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-difficulty`}
        label="Schwierigkeit"
        value={entry.difficulty ?? ''}
        onChange={(value) => onChange({ ...entry, difficulty: value || null })}
      >
        <option value="">Gemischt</option>
        <option value="leicht">Leicht</option>
        <option value="mittel">Mittel</option>
        <option value="schwer">Schwer</option>
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-answers`}
        label="Was zählt"
        value={entry.answers}
        onChange={(value) => onChange({ ...entry, answers: value as MusicQuizAnswers })}
      >
        <option value="TITLE">Nur der Titel</option>
        <option value="TITLE_OR_ARTIST">Titel oder Interpret</option>
      </SelectSetting>
      <SelectSetting
        id={`${idPrefix}-sound`}
        label="Wo der Ton spielt"
        value={entry.sound}
        onChange={(value) => onChange({ ...entry, sound: value as MusicQuizSound })}
      >
        <option value="EVERY_DEVICE">Auf jedem Gerät</option>
        <option value="MAIN_SCREEN">Nur auf dem Hauptbildschirm</option>
      </SelectSetting>
      <p className="text-sm text-muted-foreground">
        Die Hörproben kommen von Deezer. Jedes Handy kann den Ton auch selbst ein- und ausschalten.
      </p>
    </SettingsGroups>
  )
}
