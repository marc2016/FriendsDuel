import { InBar } from '@/components/InBar'
import type { BlindStopwatchView, StopwatchResult, TeamView } from '@/generated/messages'
import {
  BLIND_HINT,
  bestLine,
  heatLine,
  pointsOfBothTeams,
  secondsText,
} from '@/rounds/blindStopwatch/blindStopwatchText'
import { FigureLine } from '@/rounds/estimationDuel/FigureLine'
import { Ranking } from '@/rounds/blindStopwatch/Ranking'
import { StopButton } from '@/rounds/blindStopwatch/StopButton'
import { StopwatchDisplay, useClockFace } from '@/rounds/blindStopwatch/StopwatchDisplay'
import { useStopwatchStart } from '@/rounds/blindStopwatch/useStopwatchStart'
import { OnTheWall } from '@/rounds/OnTheWall'
import { useWideScreen } from '@/lib/useWideScreen'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function BlindStopwatchPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt = null,
  teams = [],
}: PhoneViewProps) {
  const view = content as BlindStopwatchView
  return (
    <div className="flex flex-col gap-3">
      <p className="flex justify-between gap-2 text-[0.875em] text-muted-foreground">
        <span>{heatLine(view)}</span>
        <span>Runde: {pointsOfBothTeams(view.roundPoints)}</span>
      </p>
      {view.phase === 'running' && (
        <RunningHeat
          view={view}
          signalAt={signalAt}
          mayStop={allowedActions.includes('BUZZ')}
          act={act}
          problem={problem}
        />
      )}
      {view.result && <StopsOnLine result={view.result} teams={teams} />}
      {view.phase === 'over' && <p className="text-center">Die Blind-Stoppuhr ist vorbei.</p>}
    </div>
  )
}

/**
 * Everybody stands on the time line where they stopped, the target marked between them. A phone has
 * no room for the names at the line, so that the ranking stands below it.
 */
function StopsOnLine({ result, teams }: { result: StopwatchResult; teams: TeamView[] }) {
  const wide = useWideScreen()
  const stops = result.ranking.flatMap(({ nickname, team, hundredths, deviation }) =>
    hundredths === null || deviation === null
      ? []
      : [{ nickname, team, value: hundredths, distance: Math.abs(deviation) }],
  )
  const missing = result.ranking.filter(({ hundredths }) => hundredths === null)
  if (stops.length === 0) {
    return <Ranking result={result} />
  }
  return (
    <section aria-label="Auflösung" className="flex flex-col gap-3">
      <FigureLine
        answer={result.target * 100}
        unit="s"
        write={secondsText}
        estimates={stops}
        teams={teams}
      />
      {!wide && <Ranking result={result} />}
      {wide && missing.length > 0 && (
        <p className="text-center text-muted-foreground">
          Kein Stopp: {missing.map(({ nickname }) => nickname).join(', ')}
        </p>
      )}
      {wide && (
        <p className="panel-lit px-3 py-1 text-center font-display text-2xl text-gold">
          {bestLine(result)}
        </p>
      )}
    </section>
  )
}

function RunningHeat({
  view,
  signalAt,
  mayStop,
  act,
  problem,
}: {
  view: BlindStopwatchView
  signalAt: PhoneViewProps['signalAt']
  mayStop: boolean
  act: PhoneViewProps['act']
  problem: PhoneViewProps['problem']
}) {
  const heat = String(view.roundNumber)
  const start = useStopwatchStart(signalAt ?? null, heat)
  const face = useClockFace(start, view.target)
  return (
    <>
      <OnTheWall rest={8}>
        {(size) => <StopwatchDisplay target={view.target} face={face} large={size === 'large'} />}
      </OnTheWall>
      <p className="min-h-[1.5em] text-center text-muted-foreground">
        {face.kind === 'blind' || face.kind === 'over' ? BLIND_HINT : '\u00a0'}
      </p>
      {mayStop && (
        <InBar>
          <StopButton
            key={heat}
            heat={heat}
            target={view.target}
            start={start}
            face={face}
            stopped={view.stopped}
            mayStop={mayStop}
            act={act}
          />
        </InBar>
      )}
      {problem && (
        <p role="alert" className="text-center text-destructive">
          {problem}
        </p>
      )}
    </>
  )
}
