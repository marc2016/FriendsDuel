import { InBar } from '@/components/InBar'
import { useState } from 'react'
import type { TapRaceView } from '@/generated/messages'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { OnTheWall } from '@/rounds/OnTheWall'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Lanes } from '@/rounds/tapRace/Lanes'
import { TapButton } from '@/rounds/tapRace/TapButton'
import { HeatBoard } from '@/rounds/tapRace/HeatBoard'
import { heatLine } from '@/rounds/tapRace/tapRaceText'

export function TapRacePhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const view = content as TapRaceView
  const [pending, setPending] = useState(0)
  const own = view.lanes.find((lane) =>
    view.mode === 'relay' ? lane.team === view.myTeam : lane.owner === view.me,
  )
  const hasResult = ['heatResult', 'finalResult', 'over'].includes(view.phase)
  const running = view.lanes.find((lane) => lane.runner === view.me)
  const enabled = allowedActions.includes('SUGGEST') && running !== undefined
  const confirmed = own?.taps ?? 0
  const legEnd = own?.legEnds.find((end) => end > confirmed) ?? view.distance
  const shown = Math.min(legEnd, confirmed + (enabled ? pending : 0))
  useStage3dDetail({ taps: shown })

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-sm text-muted-foreground uppercase">{heatLine(view)}</p>
      {!hasResult && (
        <OnTheWall rest={6}>
          {(size) => <Lanes view={view} size={size} ownTaps={enabled ? shown : undefined} />}
        </OnTheWall>
      )}
      {own && !hasResult && (
        <p className="flex justify-between font-display text-2xl" aria-live="polite">
          <span>
            Tipps {shown}/{view.distance}
          </span>
          {view.mode === 'solo' && <span>Platz {own.place}.</span>}
        </p>
      )}
      {view.phase === 'countdown' && (
        <p
          aria-live="assertive"
          className="flex aspect-square w-full max-w-72 sideways:absolute sideways:inset-0 sideways:m-auto sideways:max-w-40 md:absolute md:inset-0 md:m-auto items-center justify-center self-center font-display text-8xl text-gold"
        >
          {view.countdown}
        </p>
      )}
      {view.phase === 'running' && own?.finished && (
        <p className="panel-lit p-4 text-center font-display text-3xl">
          Im Ziel! {view.mode === 'solo' && `Platz ${own.place}.`}
        </p>
      )}
      {view.phase === 'running' && !own?.finished && view.mode === 'relay' && !running && own && (
        <p className="panel p-3 text-center">{waitingLine(view, own.runner, own.nextRunner)}</p>
      )}
      {view.phase === 'running' && !own?.finished && (
        <InBar>
          <TapButton
            enabled={enabled}
            act={act}
            onPending={setPending}
            confirmed={confirmed}
            legEnd={legEnd}
          />
          <p className="text-center text-sm text-muted-foreground md:hidden">
            Mit beiden Daumen abwechselnd geht's am schnellsten
          </p>
        </InBar>
      )}
      {hasResult && <HeatBoard view={view} />}
    </div>
  )
}

function waitingLine(view: TapRaceView, runner: string | null, next: string | null) {
  if (!runner) {
    return 'Deine Bahn steht.'
  }
  if (next === view.me) {
    return `${runner} läuft – du bist als Nächster dran`
  }
  return `${runner} läuft – du bist danach dran`
}
