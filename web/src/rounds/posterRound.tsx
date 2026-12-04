import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { useLatestShowMoment } from '@/connection/showMoments'
import type {
  PosterGenre,
  PosterMovies,
  PosterReveal,
  PosterRoundEffectUnion,
  PosterRoundSettings,
  PosterRoundView,
  PosterSolution,
  Team,
} from '@/generated/messages'
import { cn } from '@/lib/utils'
import { PosterImage } from '@/rounds/poster/PosterImage'
import { TmdbAttribution } from '@/rounds/poster/TmdbAttribution'
import type {
  AvatarCue,
  PhoneViewProps,
  RoundEffect,
  RoundTypeBlocks,
  SettingsFieldsProps,
  SpectatorViewProps,
} from '@/rounds/roundTypes'

const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

const UNAVAILABLE_NOTICE = 'Gerade können keine Filmplakate geladen werden.'
const OVER_NOTICE = 'Alle Plakate gespielt'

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

function usePosterShowMoment(...types: PosterRoundEffectUnion['type'][]) {
  return useLatestShowMoment(
    (moment) =>
      moment.type === 'roundEffect' &&
      moment.roundType === 'posterRound' &&
      types.includes(moment.effect.type),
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
              variant="outline"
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

const roundScores = ({ scores }: PosterRoundView) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${scores[team] ?? 0}`)
    .join(' · ')

const showsPoster = ({ phase }: PosterRoundView) => phase !== 'unavailable' && phase !== 'over'

const posterName = ({ posterNumber, posterCount }: PosterRoundView) =>
  `Plakat ${posterNumber} von ${posterCount}`

function PosterRoundPhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const poster = content as PosterRoundView
  return (
    <div className="flex flex-col items-center gap-2">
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
          {poster.imageUrl && (
            <PosterImage url={poster.imageUrl} name={posterName(poster)} className="max-h-[50vh]" />
          )}
          <p className="text-sm text-muted-foreground">{posterName(poster)}</p>
          {poster.solution ? (
            <Solution solution={poster.solution} className="text-2xl" />
          ) : (
            <p className="text-2xl font-extrabold">{poster.pointsNow} Punkte</p>
          )}
          {poster.answering && <Answerer name={poster.answering} className="text-xl font-bold" />}
          {poster.options && (
            <Help
              options={poster.options}
              className="text-base"
              onTap={
                allowedActions.includes('ANSWER')
                  ? (title) => act('ANSWER', { text: title })
                  : undefined
              }
            />
          )}
          <Guesses poster={poster} className="text-sm" />
          <p className="text-sm font-semibold">{roundScores(poster)}</p>
        </>
      )}
      <TmdbAttribution className="text-center" />
    </div>
  )
}

function PosterRoundSpectatorView({ content }: SpectatorViewProps) {
  const poster = content as PosterRoundView
  return (
    <div className="flex h-full w-full flex-col gap-[2cqh] [container-type:size]">
      {poster.phase === 'unavailable' && (
        <p className="m-auto text-center font-display text-[4cqw] tracking-wide uppercase">
          {UNAVAILABLE_NOTICE}
        </p>
      )}
      {poster.phase === 'over' && (
        <div className="m-auto flex flex-col items-center gap-[2cqh] text-center">
          <p className="font-display text-[5cqw] tracking-wide uppercase">{OVER_NOTICE}</p>
          <p className="text-[4cqw]">{roundScores(poster)}</p>
        </div>
      )}
      {showsPoster(poster) && (
        <div className="flex min-h-0 flex-1 items-center justify-center gap-[4cqw]">
          {poster.imageUrl && (
            <PosterImage
              url={poster.imageUrl}
              name={posterName(poster)}
              className="aspect-[2/3] h-full max-w-[45cqw] rounded-[1cqw]"
            />
          )}
          <div className="flex max-w-[45cqw] flex-col gap-[2cqh]">
            <p className="text-[2.5cqw] text-muted-foreground">{posterName(poster)}</p>
            {poster.solution ? (
              <Solution solution={poster.solution} className="font-display text-[5cqw]" />
            ) : (
              <p className="font-display text-[6cqw] tracking-wide">{poster.pointsNow} Punkte</p>
            )}
            {poster.answering && (
              <Answerer
                name={poster.answering}
                className="font-display text-[3.5cqw] tracking-wide"
              />
            )}
            {poster.options && <Help options={poster.options} className="text-[2.2cqw]" />}
            <Guesses poster={poster} className="text-[2cqw]" />
            <p className="text-[2.5cqw]">{roundScores(poster)}</p>
          </div>
        </div>
      )}
      <footer className="flex justify-center">
        <TmdbAttribution className="text-[1.2cqw]" />
      </footer>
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

export const posterRound: RoundTypeBlocks = {
  summary: (settings) => summary(settings as PosterRoundSettings),
  SettingsFields: PosterRoundSettingsFields,
  PhoneView: PosterRoundPhoneView,
  SpectatorView: PosterRoundSpectatorView,
  answerField: { placeholder: 'Titel eingeben', maxLength: 100 },
  avatarCues,
}
