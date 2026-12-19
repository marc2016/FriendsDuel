import { useLatestShowMoment } from '@/connection/showMoments'
import type { BlindStopwatchView } from '@/generated/messages'
import {
  BLIND_HINT,
  heatLine,
  pointsOfBothTeams,
  ruleLine,
} from '@/rounds/blindStopwatch/blindStopwatchText'
import { Ranking } from '@/rounds/blindStopwatch/Ranking'
import { StopwatchDisplay, useClockFace } from '@/rounds/blindStopwatch/StopwatchDisplay'
import { useStopwatchStart } from '@/rounds/blindStopwatch/useStopwatchStart'
import type { SignalAt, SpectatorViewProps } from '@/rounds/roundTypes'

export function BlindStopwatchSpectatorView({ content, signalAt = null }: SpectatorViewProps) {
  const view = content as BlindStopwatchView
  const revealed = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.roundType === 'blindStopwatch',
  )
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-round-line font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {heatLine(view)} · Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
      </p>
      {view.phase === 'running' && (
        <RunningClock key={view.roundNumber} view={view} signalAt={signalAt ?? null} />
      )}
      {view.result && (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-[2cqmin]">
          <div className="flex flex-col justify-center">
            <StopwatchDisplay target={view.result.target} face={{ kind: 'blind' }} large />
          </div>
          <Ranking key={revealed?.id} result={view.result} large popping={revealed !== undefined} />
        </div>
      )}
      {view.phase === 'over' && (
        <p className="m-auto text-center font-display text-[6cqmin]">
          Die Blind-Stoppuhr ist vorbei.
        </p>
      )}
    </div>
  )
}

function RunningClock({ view, signalAt }: { view: BlindStopwatchView; signalAt: SignalAt }) {
  const start = useStopwatchStart(signalAt, String(view.roundNumber))
  const face = useClockFace(start, view.target)
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[2cqmin]">
      <div className="w-[60%]">
        <StopwatchDisplay target={view.target} face={face} large />
      </div>
      <p className="text-center text-round-line text-muted-foreground">
        {face.kind === 'blind' || face.kind === 'over' ? BLIND_HINT : '\u00a0'}
      </p>
      <p className="panel max-w-[70%] p-[1.5cqmin] text-center text-round-detail">
        {ruleLine(view.target)}
      </p>
    </div>
  )
}
