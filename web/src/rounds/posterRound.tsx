import { InBar } from '@/components/InBar'
import { useOnTelevision } from '@/lib/television'
import { useWideScreen } from '@/lib/useWideScreen'
import {
  NumberSetting,
  SelectSetting,
  SettingsGroups,
  SwitchSetting,
} from '@/components/settings/fields'
import { Button } from '@/components/ui/button'
import type {
  PosterGenre,
  PosterMovies,
  PosterReveal,
  PosterRoundChoices,
  PosterRoundEffectUnion,
  PosterRoundSettings,
  PosterRoundView,
  PosterSolution,
  PosterSource,
  Team,
} from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useDrawnByGodot } from '@/looks/stage3d/stage3dContext'
import { posterName, roundScores, TEAM_NAMES } from '@/rounds/poster/names'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'
import { PosterImage } from '@/rounds/poster/PosterImage'
import { PosterStudio } from '@/rounds/poster/PosterStudio'
import { TmdbAttribution } from '@/rounds/poster/TmdbAttribution'
import { ExampleClip } from '@/rounds/posterRound/ExampleClip'
import type {
  AvatarCue,
  PhoneViewProps,
  RoundEffect,
  RoundTypeBlocks,
  SettingsFieldsProps,
  SpectatorViewProps,
} from '@/rounds/roundTypes'

const UNAVAILABLE_NOTICE = 'Gerade können keine Filmplakate geladen werden.'
const OVER_NOTICE = 'Alle Plakate gespielt'

const REVEAL_NAMES: Record<PosterReveal, string> = {
  PIXELS: 'verpixelt',
  TILES: 'Quadrat für Quadrat',
  BOTH: 'verpixelte Quadrate',
}

const REVEAL_CHOICES: Record<PosterReveal, string> = {
  PIXELS: 'verpixelt',
  TILES: 'Quadrat für Quadrat',
  BOTH: 'beides',
}

const SOURCE_CHOICES: Record<PosterSource, string> = {
  OWN: 'Eigene Pixel-Plakate',
  TMDB: 'Echte Plakate von TMDB',
}

const moviesChoicesOf = (source: PosterSource): Record<PosterMovies, string> => ({
  POPULAR: source === 'OWN' ? 'Alle Filme' : 'Populäre Filme',
  DECADE: 'Ein Jahrzehnt',
  GENRE: 'Ein Genre',
})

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

// None of our own posters shows a war movie.
const GENRES_OF_OWN_POSTERS: Partial<Record<PosterGenre, string>> = {
  ...GENRE_NAMES,
}
delete GENRES_OF_OWN_POSTERS.WAR

function choiceOfMovies({ movies, decade, genre, source }: PosterRoundSettings) {
  switch (movies) {
    case 'POPULAR':
      return source === 'OWN' ? 'eigene Plakate' : 'populäre Filme'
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

type SelectFieldProps<T extends string> = {
  id: string
  label: string
  value: T | null
  choices: Partial<Record<T, string>>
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
    <SelectSetting
      id={id}
      label={label}
      value={value ?? ''}
      onChange={(chosen) => onChange(chosen as T)}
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
    </SelectSetting>
  )
}

function PosterRoundSettingsFields({ settings, choices, onChange, idPrefix }: SettingsFieldsProps) {
  const poster = settings as PosterRoundSettings
  const change = (changed: Partial<PosterRoundSettings>) => onChange({ ...poster, ...changed })
  const { tmdb } = choices as PosterRoundChoices
  return (
    <SettingsGroups>
      {(tmdb || poster.source === 'TMDB') && (
        <SelectField
          id={`${idPrefix}-source`}
          label="Plakate"
          value={poster.source}
          choices={SOURCE_CHOICES}
          onChange={(source) =>
            change(
              source === 'OWN' && poster.genre === 'WAR' ? { source, genre: null } : { source },
            )
          }
        />
      )}
      <NumberSetting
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
      <NumberSetting
        id={`${idPrefix}-seconds-until-sharp`}
        label="Sekunden bis scharf"
        value={poster.secondsUntilSharp}
        min={10}
        max={90}
        onChange={(secondsUntilSharp) => change({ secondsUntilSharp })}
      />
      <SwitchSetting
        id={`${idPrefix}-help`}
        label="Hilfe mit Titeln"
        checked={poster.help}
        onChange={(help) => change({ help })}
      />
      <NumberSetting
        id={`${idPrefix}-help-after-seconds`}
        label="Hilfe ab Sekunde"
        value={poster.helpAfterSeconds}
        min={0}
        max={poster.secondsUntilSharp}
        onChange={(helpAfterSeconds) => change({ helpAfterSeconds })}
      />
      <NumberSetting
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
        choices={moviesChoicesOf(poster.source)}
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
          choices={poster.source === 'OWN' ? GENRES_OF_OWN_POSTERS : GENRE_NAMES}
          onChange={(genre) => change({ genre })}
        />
      )}
      {poster.source === 'TMDB' && <TmdbAttribution />}
    </SettingsGroups>
  )
}

function Solution({ solution, className }: { solution: PosterSolution; className: string }) {
  const resolved = usePosterShowMoment('solved', 'unsolved')
  return (
    <div
      key={resolved?.id ?? 'no resolution'}
      className={cn('text-center', className, resolved && 'motion-safe:animate-pop')}
    >
      <h2 className="font-extrabold">{solution.title}</h2>
      {solution.originalTitle !== solution.title && (
        <p className="text-[0.5em] text-muted-foreground">{solution.originalTitle}</p>
      )}
      <p className="text-[0.5em]">
        {solution.solvedBy && solution.team
          ? `${solution.solvedBy} lag richtig: ${solution.points} Punkte für ${TEAM_NAMES[solution.team]}`
          : 'Niemand hat das Plakat erkannt.'}
      </p>
    </div>
  )
}

function Answerer({ name, className }: { name: string; className: string }) {
  const buzz = usePosterShowMoment('buzzed')
  return (
    <p key={buzz?.id ?? 'no buzz'} className={cn(className, buzz && 'motion-safe:animate-pop')}>
      {name} antwortet
    </p>
  )
}

function Guesses({ poster, className }: { poster: PosterRoundView; className: string }) {
  const wrong = usePosterShowMoment('wrongTitle')
  const newest = poster.wrongTitles.length - 1
  return (
    <div className={cn('flex flex-col items-center gap-1 text-center', className)}>
      {poster.wrongTitles.length > 0 && (
        <ul aria-label="Falsche Titel">
          {poster.wrongTitles.map(({ player, text }, index) => (
            <li
              key={index === newest ? `newest-${wrong?.id}` : index}
              className={cn(index === newest && wrong && 'motion-safe:animate-pop')}
            >
              {player}: <span className="line-through">„{text}“</span> – falsch
            </li>
          ))}
        </ul>
      )}
      {poster.lockedOut.length > 0 && (
        <p className="text-muted-foreground">Gesperrt: {poster.lockedOut.join(', ')}</p>
      )}
    </div>
  )
}

type HelpProps = {
  options: string[]
  className: string
  onTap?: (title: string) => void
}

function Help({ options, className, onTap }: HelpProps) {
  const shown = usePosterShowMoment('helpShown')
  return (
    <ul
      key={shown?.id ?? 'no help shown'}
      aria-label="Hilfe"
      className={cn(
        'flex flex-wrap justify-center gap-[0.5em]',
        className,
        shown && 'motion-safe:animate-pop',
      )}
    >
      {options.map((title) => (
        <li key={title}>
          {onTap ? (
            <Button
              variant="secondary"
              className="h-auto min-h-10 py-2 whitespace-normal"
              onClick={() => onTap(title)}
            >
              {title}
            </Button>
          ) : (
            <span className="inline-block rounded-[0.4em] border px-[0.7em] py-[0.25em]">
              {title}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

const showsPoster = ({ phase }: PosterRoundView) => phase !== 'unavailable' && phase !== 'over'

function PosterRoundPhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const wide = useWideScreen()
  const onTelevision = useOnTelevision()
  const drawnByGodot = useDrawnByGodot('posterRound')
  const poster = content as PosterRoundView
  const mayAnswer = allowedActions.includes('ANSWER')
  const help = poster.options && (
    <Help
      options={poster.options}
      className="text-base"
      onTap={mayAnswer ? (title) => act('ANSWER', { text: title }) : undefined}
    />
  )
  return (
    <div className="beside-the-field flex flex-col items-center gap-2">
      {poster.phase === 'unavailable' && (
        <p className="text-center text-xl font-bold">{UNAVAILABLE_NOTICE}</p>
      )}
      {poster.phase === 'over' && (
        <>
          <p className="text-center text-xl font-bold">{OVER_NOTICE}</p>
          <p className="text-lg font-semibold">{roundScores(poster)}</p>
        </>
      )}
      {showsPoster(poster) && (
        <>
          <div className="flex w-full items-baseline justify-between gap-2 sideways:flex-col">
            <p className="text-sm text-muted-foreground">
              <span>{posterName(poster)}</span> · <span>{roundScores(poster)}</span>
            </p>
            {!poster.solution && (
              <p className="shrink-0 text-xl font-extrabold whitespace-nowrap">
                {poster.pointsNow} Punkte
              </p>
            )}
          </div>
          {poster.imageUrl && !onTelevision && (
            <PosterImage
              url={poster.imageUrl}
              name={posterName(poster)}
              className="picture-beside max-h-[clamp(5.5rem,calc(100dvh-var(--footer-height,0px)-31rem),50vh)] md:max-h-[calc(var(--field-room,60vh)-13rem)]"
            />
          )}
          {poster.solution && <Solution solution={poster.solution} className="text-2xl" />}
          {poster.answering && <Answerer name={poster.answering} className="text-xl font-bold" />}
          {help && (mayAnswer && drawnByGodot ? <InBar>{help}</InBar> : help)}
          <Guesses poster={poster} className="text-sm" />
        </>
      )}
      {/* On a phone the note stands below the buzzer, which needs its place more. */}
      {poster.fromTmdb &&
        (wide ? (
          <TmdbAttribution className="text-center" />
        ) : (
          <InBar>
            <TmdbAttribution className="text-center" />
          </InBar>
        ))}
    </div>
  )
}

function PosterRoundSpectatorView({ content }: SpectatorViewProps) {
  const poster = content as PosterRoundView
  return (
    <div className="relative flex h-full w-full flex-col gap-[1.6cqmin] overflow-hidden px-[2cqmin] [container-type:size]">
      {poster.phase === 'unavailable' && (
        <p className="m-auto text-center font-display text-[4cqw] tracking-wide uppercase">
          {UNAVAILABLE_NOTICE}
        </p>
      )}
      {poster.phase === 'over' && (
        <div className="m-auto flex flex-col items-center gap-[2cqh] text-center">
          <p className="font-display text-[5cqw] tracking-wide text-gold uppercase">
            {OVER_NOTICE}
          </p>
          <p className="text-[4cqw]">{roundScores(poster)}</p>
        </div>
      )}
      {showsPoster(poster) && <PosterStudio view={poster} />}
      {poster.fromTmdb && (
        <footer className="flex shrink-0 justify-center">
          <TmdbAttribution className="text-round-source" />
        </footer>
      )}
    </div>
  )
}

function avatarCues(effect: RoundEffect): AvatarCue[] {
  const posterEffect = effect as PosterRoundEffectUnion
  switch (posterEffect.type) {
    case 'wrongTitle':
      return [{ mood: 'shocked', player: posterEffect.player }]
    case 'unsolved':
      return (Object.keys(TEAM_NAMES) as Team[]).map((team) => ({ mood: 'sad', team }))
    default:
      return []
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as PosterRoundEffectUnion
  return shown.type === 'solved'
}

export const posterRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PosterRoundSettings),
  SettingsFields: PosterRoundSettingsFields,
  spokenAnswers: true,
  PhoneView: PosterRoundPhoneView,
  SpectatorView: PosterRoundSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    onTelevision: (content) => {
      const poster = content as PosterRoundView
      return showsPoster(poster) && !poster.solution
    },
  },
  answerField: { placeholder: 'Titel eingeben', maxLength: 100 },
  avatarCues,
  applauds,
}
