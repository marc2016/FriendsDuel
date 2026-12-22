import { InBar } from '@/components/InBar'
import type { BlindStopwatchView } from '@/generated/messages'
import { BLIND_HINT, heatLine, pointsOfBothTeams } from '@/rounds/blindStopwatch/blindStopwatchText'
import { Ranking } from '@/rounds/blindStopwatch/Ranking'
import { StopButton } from '@/rounds/blindStopwatch/StopButton'
import { StopwatchDisplay, useClockFace } from '@/rounds/blindStopwatch/StopwatchDisplay'
import { useStopwatchStart } from '@/rounds/blindStopwatch/useStopwatchStart'
import { OnTheWall } from '@/rounds/OnTheWall'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function BlindStopwatchPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt = null,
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
      {view.result && <Ranking result={view.result} />}
      {view.phase === 'over' && <p className="text-center">Die Blind-Stoppuhr ist vorbei.</p>}
    </div>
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
