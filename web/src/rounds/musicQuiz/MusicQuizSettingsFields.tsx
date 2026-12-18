import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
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
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-songs`}>Zahl der Lieder</Label>
        <Input
          id={`${idPrefix}-songs`}
          type="number"
          min={1}
          max={10}
          value={entry.songs}
          onChange={(event) => onChange({ ...entry, songs: Number(event.target.value) })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={entry.pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            onChange({ ...entry, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasSongs ? offered.name : `${offered.name} (keine Lieder)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-difficulty`}>Schwierigkeit</Label>
        <NativeSelect
          id={`${idPrefix}-difficulty`}
          value={entry.difficulty ?? ''}
          onChange={(event) => onChange({ ...entry, difficulty: event.target.value || null })}
        >
          <option value="">Gemischt</option>
          <option value="leicht">Leicht</option>
          <option value="mittel">Mittel</option>
          <option value="schwer">Schwer</option>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-answers`}>Was zählt</Label>
        <NativeSelect
          id={`${idPrefix}-answers`}
          value={entry.answers}
          onChange={(event) =>
            onChange({ ...entry, answers: event.target.value as MusicQuizAnswers })
          }
        >
          <option value="TITLE">Nur der Titel</option>
          <option value="TITLE_OR_ARTIST">Titel oder Interpret</option>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-sound`}>Wo der Ton spielt</Label>
        <NativeSelect
          id={`${idPrefix}-sound`}
          value={entry.sound}
          onChange={(event) => onChange({ ...entry, sound: event.target.value as MusicQuizSound })}
        >
          <option value="EVERY_DEVICE">Auf jedem Gerät</option>
          <option value="MAIN_SCREEN">Nur auf dem Hauptbildschirm</option>
        </NativeSelect>
      </div>
      <p className="text-sm text-muted-foreground">
        Die Hörproben kommen von Deezer. Jedes Handy kann den Ton auch selbst ein- und ausschalten.
      </p>
    </div>
  )
}
