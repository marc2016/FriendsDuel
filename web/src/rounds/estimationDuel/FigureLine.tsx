import type { CSSProperties } from 'react'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useAvatarMood } from '@/avatar/moods'
import type { EstimationDuelEstimate, PlayerView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { spreadOnLine } from '@/rounds/estimationDuel/figureLineLayout'
import { shownNumber, withUnit } from '@/rounds/estimationDuel/numbers'

// The longest number that fits below a figure on a phone and on larger screens. Beyond that every
// figure carries its rank, and the numbers stand in the list.
const FITS_ON_PHONE = 5
const FITS_ON_WIDE = 9

type Estimate = Pick<EstimationDuelEstimate, 'nickname' | 'team' | 'value' | 'distance'>

type FigureLineProps = {
  answer: number
  unit: string | null
  estimates: Estimate[]
  teams: TeamView[]
  /** Writes a number, where it is not simply one with a unit. */
  write?: (value: number) => string
}

/** The players stand on the number line where they estimated, the right number above its mark. */
export function FigureLine({ answer, unit, estimates, teams, write }: FigureLineProps) {
  const { answerAt, places, width } = spreadOnLine(
    answer,
    estimates.map(({ value }) => value),
  )
  const players = new Map(
    teams.flatMap((team) => team.players).map((player) => [player.nickname, player]),
  )
  const shown = write ?? ((value: number) => shownNumber(value, unit))
  const longest = Math.max(0, ...estimates.map(({ value }) => shown(value).length))
  return (
    <figure aria-label="Zahlenstrahl" className="figure-line @container w-full">
      {/* Shifted by its own place, the number stays inside the panel and above its mark. */}
      <p
        className="w-max max-w-full text-center font-display text-4xl leading-tight text-gold md:text-5xl"
        style={{ marginLeft: `${answerAt * 100}%`, translate: `${-answerAt * 100}% 0` }}
      >
        <span className="sr-only">Richtig: </span>
        {write ? `${write(answer)} ${unit ?? ''}` : withUnit(answer, unit)}
      </p>
      <div
        className="relative"
        style={{ '--figure-width': `min(${width * 100}cqw, 11.5dvh)` } as CSSProperties}
      >
        <span
          data-testid="answer-mark"
          aria-hidden="true"
          className="absolute top-0 h-[calc(var(--figure-width)*1.375+1.5rem)] -translate-x-1/2 border-l-4 border-dashed border-gold"
          style={{ left: `${answerAt * 100}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-[calc(var(--figure-width)*1.375+1.5rem)] h-1 bg-foreground"
        />
        <ul aria-label="Figuren auf dem Zahlenstrahl" className="flex h-full pt-6">
          {estimates.map((estimate, index) => (
            <FigureOnLine
              key={estimate.nickname}
              estimate={estimate}
              player={players.get(estimate.nickname)}
              number={shown(estimate.value)}
              at={places[index]}
              width={width}
              rank={rankOf(estimate, estimates)}
              numberOnPhone={longest <= FITS_ON_PHONE && estimates.length <= 6}
              numberOnWide={longest <= FITS_ON_WIDE}
            />
          ))}
          <li
            aria-hidden="true"
            className="h-[calc(var(--figure-width)*1.375+2.25rem)] md:h-[calc(var(--figure-width)*1.375+3.75rem)]"
          />
        </ul>
      </div>
    </figure>
  )
}

/** Players who were equally far off share a rank. */
export function rankOf(estimate: Estimate, estimates: Estimate[]) {
  return 1 + estimates.filter(({ distance }) => distance < estimate.distance).length
}

function FigureOnLine({
  estimate,
  player,
  number,
  at,
  width,
  rank,
  numberOnPhone,
  numberOnWide,
}: {
  estimate: Estimate
  player?: PlayerView
  number: string
  at: number
  width: number
  rank: number
  numberOnPhone: boolean
  numberOnWide: boolean
}) {
  const { nickname, team } = estimate
  const mood = useAvatarMood(nickname, team)
  return (
    <li
      data-team={team}
      className={cn(
        'absolute flex -translate-x-1/2 flex-col items-center',
        TEAM_COLOURS[team].team,
      )}
      style={{ left: `${at * 100}%`, width: `${width * 100}%` }}
    >
      <span className="block w-(--figure-width)">
        {player && <AvatarFigure avatar={player.avatar} team={team} name={nickname} mood={mood} />}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'mt-2 hidden max-w-full truncate text-base leading-tight md:block',
          player?.self ? 'bg-gold px-1 text-ink' : TEAM_COLOURS[team].name,
        )}
      >
        {nickname}
      </span>
      <span
        aria-hidden="true"
        className="mt-2 text-sm leading-tight font-bold md:mt-0 md:text-base"
      >
        <span className="md:hidden">{numberOnPhone ? number : `${rank}.`}</span>
        <span className="hidden md:inline">{numberOnWide ? number : `${rank}.`}</span>
      </span>
    </li>
  )
}
