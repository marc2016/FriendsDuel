import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type {
  PosterGenre,
  PosterMovies,
  PosterReveal,
  PosterRoundSettings,
  PosterRoundView,
} from '@/generated/messages'
import { TmdbAttribution } from '@/rounds/poster/TmdbAttribution'
import type {
  PhoneViewProps,
  RoundTypeBlocks,
  SettingsFieldsProps,
  SpectatorViewProps,
} from '@/rounds/roundTypes'

const UNAVAILABLE_NOTICE = 'Gerade können keine Filmplakate geladen werden.'

const REVEAL_NAMES: Record<PosterReveal, string> = {
  PIXELS: 'verpixelt',
  TILES: 'Kacheln',
  BOTH: 'verpixelte Kacheln',
}

const REVEAL_CHOICES: Record<PosterReveal, string> = {
  PIXELS: 'verpixelt',
  TILES: 'Kacheln',
  BOTH: 'beides',
}

const MOVIES_CHOICES: Record<PosterMovies, string> = {
  POPULAR: 'Populäre Filme',
  DECADE: 'Ein Jahrzehnt',
  GENRE: 'Ein Genre',
}

const decadeName = (decade: number) => `${decade}er`

const DECADE_CHOICES: Record<string, string> = Object.fromEntries(
  [1960, 1970, 1980, 1990, 2000, 2010, 2020].map((decade) => [String(decade), decadeName(decade)]),
)

const GENRE_NAMES: Record<PosterGenre, string> = {
  ACTION: 'Action',
  ADVENTURE: 'Abenteuer',
  ANIMATION: 'Animation',
  COMEDY: 'Komödie',
  CRIME: 'Krimi',
  DRAMA: 'Drama',
  FAMILY: 'Familie',
  FANTASY: 'Fantasy',
  HISTORY: 'Historie',
  HORROR: 'Horror',
  ROMANCE: 'Liebesfilm',
  MYSTERY: 'Mystery',
  SCIENCE_FICTION: 'Science-Fiction',
  THRILLER: 'Thriller',
  WESTERN: 'Western',
  WAR: 'Kriegsfilm',
  MUSIC: 'Musik',
}

function choiceOfMovies({ movies, decade, genre }: PosterRoundSettings) {
  switch (movies) {
    case 'POPULAR':
      return 'populäre Filme'
    case 'DECADE':
      return decade === null ? null : decadeName(decade)
    case 'GENRE':
      return genre ? GENRE_NAMES[genre] : null
  }
}

function summary(settings: PosterRoundSettings) {
  return [
    settings.posterCount === 1 ? '1 Plakat' : `${settings.posterCount} Plakate`,
    REVEAL_NAMES[settings.reveal],
    choiceOfMovies(settings),
  ]
    .filter(Boolean)
    .join(' · ')
}

type NumberFieldProps = {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

function NumberField({ id, label, value, min, max, onChange }: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

type SelectFieldProps<T extends string> = {
  id: string
  label: string
  value: T | null
  choices: Record<T, string>
  onChange: (value: T) => void
}

function SelectField<T extends string>({
  id,
  label,
  value,
  choices,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {value === null && (
          <option value="" disabled>
            Bitte wählen
          </option>
        )}
        {(Object.entries(choices) as [T, string][]).map(([choice, name]) => (
          <option key={choice} value={choice}>
            {name}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
}

function PosterRoundSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const poster = settings as PosterRoundSettings
  const change = (changed: Partial<PosterRoundSettings>) => onChange({ ...poster, ...changed })
  return (
    <div className="flex flex-col gap-3">
      <NumberField
        id={`${idPrefix}-poster-count`}
        label="Plakate pro Runde"
        value={poster.posterCount}
        min={1}
        max={10}
        onChange={(posterCount) => change({ posterCount })}
      />
      <SelectField
        id={`${idPrefix}-reveal`}
        label="Aufdecken"
        value={poster.reveal}
        choices={REVEAL_CHOICES}
        onChange={(reveal) => change({ reveal })}
      />
      <NumberField
        id={`${idPrefix}-seconds-until-sharp`}
        label="Sekunden bis scharf"
        value={poster.secondsUntilSharp}
        min={10}
        max={90}
        onChange={(secondsUntilSharp) => change({ secondsUntilSharp })}
      />
      <div className="flex items-center gap-2">
        <input
          id={`${idPrefix}-help`}
          type="checkbox"
          className="size-4 accent-primary"
          checked={poster.help}
          onChange={(event) => change({ help: event.target.checked })}
        />
        <Label htmlFor={`${idPrefix}-help`}>Hilfe mit Titeln</Label>
      </div>
      <NumberField
        id={`${idPrefix}-help-after-seconds`}
        label="Hilfe ab Sekunde"
        value={poster.helpAfterSeconds}
        min={0}
        max={poster.secondsUntilSharp}
        onChange={(helpAfterSeconds) => change({ helpAfterSeconds })}
      />
      <NumberField
        id={`${idPrefix}-help-options`}
        label="Titel in der Hilfe"
        value={poster.helpOptions}
        min={2}
        max={6}
        onChange={(helpOptions) => change({ helpOptions })}
      />
      <SelectField
        id={`${idPrefix}-movies`}
        label="Filmauswahl"
        value={poster.movies}
        choices={MOVIES_CHOICES}
        onChange={(movies) => change({ movies })}
      />
      {poster.movies === 'DECADE' && (
        <SelectField
          id={`${idPrefix}-decade`}
          label="Jahrzehnt"
          value={poster.decade === null ? null : String(poster.decade)}
          choices={DECADE_CHOICES}
          onChange={(decade) => change({ decade: Number(decade) })}
        />
      )}
      {poster.movies === 'GENRE' && (
        <SelectField
          id={`${idPrefix}-genre`}
          label="Genre"
          value={poster.genre}
          choices={GENRE_NAMES}
          onChange={(genre) => change({ genre })}
        />
      )}
      <TmdbAttribution />
    </div>
  )
}

function PosterRoundPhoneView({ content }: PhoneViewProps) {
  const { phase } = content as PosterRoundView
  return phase === 'unavailable' ? (
    <p className="text-center text-xl font-bold">{UNAVAILABLE_NOTICE}</p>
  ) : null
}

function PosterRoundSpectatorView({ content }: SpectatorViewProps) {
  const { phase } = content as PosterRoundView
  return (
    <div className="flex h-full w-full items-center justify-center [container-type:size]">
      {phase === 'unavailable' && (
        <p className="text-center font-display text-[4cqw] tracking-wide uppercase">
          {UNAVAILABLE_NOTICE}
        </p>
      )}
    </div>
  )
}

export const posterRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PosterRoundSettings),
  SettingsFields: PosterRoundSettingsFields,
  PhoneView: PosterRoundPhoneView,
  SpectatorView: PosterRoundSpectatorView,
}
