import type { CountryOutlinesView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CountryMap } from '@/rounds/countryOutlines/CountryMap'
import { useRevealMoment, useSolvedMoment } from '@/rounds/countryOutlines/countryOutlinesEffects'
import { FlagPicture } from '@/rounds/countryOutlines/FlagPicture'
import { HintSteps } from '@/rounds/countryOutlines/HintSteps'
import {
  ALL_GUESSED,
  NOTHING_TO_GUESS,
  progressOf,
  roundScores,
  solversText,
  wordsOf,
} from '@/rounds/countryOutlines/texts'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

export function CountryOutlinesSpectatorView({ content }: SpectatorViewProps) {
  return <OutlineBoard view={content as CountryOutlinesView} />
}

/** The map with its hints or its solution; `note` is a line for the player of this device. */
export function OutlineBoard({ view, note }: { view: CountryOutlinesView; note?: string }) {
  const solved = useSolvedMoment()
  if (view.phase === 'OVER') {
    return (
      <div className="m-auto flex flex-col items-center gap-[2cqmin] text-center">
        <p className="font-display text-[6cqmin] text-gold">
          {view.count === 0 ? NOTHING_TO_GUESS : ALL_GUESSED}
        </p>
        <p className="text-[4cqmin]">{roundScores(view)}</p>
      </div>
    )
  }
  const revealed = view.phase === 'REVEALED'
  return (
    <div className="flex h-full w-full flex-col items-center gap-[1.2cqmin] overflow-hidden p-[1.6cqmin]">
      <p className="stage-caption shrink-0 text-round-caption font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {progressOf(view)} · {roundScores(view)}
      </p>
      <h2
        key={revealed ? 'still' : solved}
        className={cn(
          'shrink-0 text-center font-display text-[4.4cqmin] leading-tight wrap-anywhere',
          !revealed && solved !== undefined && view.solvers.length > 0 && 'motion-safe:animate-pop',
        )}
      >
        {revealed || view.solvers.length > 0 ? solversText(view) : wordsOf(view).question}
      </h2>
      <CountryMap view={view} className="flex-1" labelClassName="text-[4cqmin]" />
      {view.solution ? <Solution view={view} /> : <HintSteps view={view} />}
      {note && <p className="shrink-0 text-round-line font-semibold wrap-anywhere">{note}</p>}
    </div>
  )
}

function Solution({ view }: { view: CountryOutlinesView }) {
  const revealed = useRevealMoment()
  const { name, place, fact, flag, wrong } = view.solution!
  return (
    <div
      key={revealed ?? 'still'}
      className={cn(
        'panel-lit flex w-full shrink-0 items-center gap-[2cqmin] px-[2cqmin] py-[1cqmin]',
        revealed && 'motion-safe:animate-pop',
      )}
    >
      {flag && <FlagPicture flag={flag} className="h-[11cqmin]" />}
      <div className="flex min-w-0 flex-1 flex-col gap-[0.4cqmin]">
        <p className="flex flex-wrap items-baseline gap-x-[2cqmin] leading-tight">
          <span className="font-display text-[6cqmin] wrap-anywhere text-gold">{name}</span>
          <span className="text-round-line">
            {wordsOf(view).place}: {place}
          </span>
        </p>
        <p className="text-round-line leading-tight">{fact}</p>
        {wrong.length > 0 && (
          <p className="line-clamp-1 text-round-caption text-muted-foreground">
            Auch getippt: {wrong.map(({ player, text }) => `${text} (${player})`).join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}
