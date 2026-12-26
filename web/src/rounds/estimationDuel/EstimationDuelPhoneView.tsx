import type { EstimationDuelReveal, EstimationDuelView, Team, TeamView } from '@/generated/messages'
import { useOnTelevision } from '@/lib/television'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { FigureLine } from '@/rounds/estimationDuel/FigureLine'
import { pointsOfBothTeams, TEAM_NAMES, withUnit } from '@/rounds/estimationDuel/numbers'
import { RankedEstimates } from '@/rounds/estimationDuel/RankedEstimates'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'

/** The panel of the own screen; the figures below it belong to the platform until the reveal. */
export function EstimationDuelPhoneView({ content, teams = [] }: PhoneViewProps) {
  const view = content as EstimationDuelView
  const onTelevision = useOnTelevision()
  if (view.questionCount === 0) {
    return <p>Der Katalog hatte keine Frage für diese Runde.</p>
  }
  if (view.reveal) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-center text-muted-foreground wrap-anywhere md:text-xl">
          {view.question}
        </h2>
        <FigureLine
          answer={view.reveal.answer}
          unit={view.unit}
          estimates={view.reveal.estimates}
          teams={teams}
        />
        <Winners reveal={view.reveal} self={selfIn(teams)} />
        <RankedEstimates estimates={view.reveal.estimates} unit={view.unit} self={selfIn(teams)} />
        <div className="flex flex-wrap items-center justify-between gap-x-6 text-sm text-muted-foreground">
          <p>Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}</p>
          <p>
            Quelle: {view.reveal.source} ({view.reveal.asOf})
          </p>
        </div>
      </div>
    )
  }
  const waitingFor = view.players
    .map(({ nickname }) => nickname)
    .filter((nickname) => !view.estimated.includes(nickname))
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 md:gap-4">
      {!onTelevision && (
        <h2 className="text-center text-2xl leading-tight font-bold wrap-anywhere md:text-4xl">
          {view.question}
        </h2>
      )}
      {view.suspense && (
        <UncoveredAnswers
          suspense={view.suspense}
          label="Schätzungen"
          shown={(text) => withUnit(Number(text), view.unit)}
        />
      )}
      {!view.suspense && view.ownEstimate !== null && (
        <>
          <p className="border-3 border-gold px-3 py-2 text-center md:flex md:h-18 md:items-center md:justify-center md:gap-4 md:py-0">
            <span className="block text-muted-foreground">Deine Schätzung: </span>
            <strong className="block font-display text-4xl leading-tight text-gold">
              {withUnit(view.ownEstimate, view.unit)}
            </strong>
          </p>
          {waitingFor.length > 0 && <p className="text-center">Warten auf {listed(waitingFor)}</p>}
        </>
      )}
    </div>
  )
}

const selfIn = (teams: TeamView[]) =>
  teams.flatMap((team) => team.players).find((player) => player.self)?.nickname

const MOST_NAMES = 4

function listed(names: string[]) {
  return names.length > MOST_NAMES
    ? `${names.length} Spieler`
    : new Intl.ListFormat('de').format(names)
}

function Winners({ reveal, self }: { reveal: EstimationDuelReveal; self?: string }) {
  const closest = reveal.estimates.filter((estimate) => estimate.closest)
  if (closest.length === 0) {
    return <p className="text-center text-lg md:text-2xl">Niemand hat geschätzt.</p>
  }
  const selfIsClosest = closest.some(({ nickname }) => nickname === self)
  const names = listed(closest.map(({ nickname }) => nickname))
  const who = selfIsClosest
    ? 'Du bist am nächsten dran!'
    : `${names} ${closest.length > 1 ? 'waren' : 'war'} am nächsten dran.`
  return (
    <p className="flex flex-wrap justify-center gap-x-3 text-center text-lg leading-snug md:text-2xl">
      <span>{who}</span>
      {reveal.winners.map((team) => (
        <strong key={team} className={TEAM_COLOURS[team].name}>
          {pointsFor(team, reveal.points[team] ?? 0)}
        </strong>
      ))}
    </p>
  )
}

const pointsFor = (team: Team, points: number) =>
  `${points} ${points === 1 ? 'Punkt' : 'Punkte'} für ${TEAM_NAMES[team]}`
