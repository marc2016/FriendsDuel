import { useLatestShowMoment } from '@/connection/showMoments'
import type { TapRaceEffectUnion, TapRaceView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { HeatBoard } from '@/rounds/tapRace/HeatBoard'
import { Lanes } from '@/rounds/tapRace/Lanes'
import { HINT, heatLine, relayLine } from '@/rounds/tapRace/tapRaceText'

export function TapRaceSpectatorView({ content }: SpectatorViewProps) {
  const view = content as TapRaceView
  const moment = useLatestShowMoment(
    (each) => each.type === 'roundEffect' && each.roundType === 'tapRace',
  )
  const effect =
    moment?.moment.type === 'roundEffect' ? (moment.moment.effect as TapRaceEffectUnion) : undefined
  const finished = effect?.type === 'finished' ? effect.owner : undefined
  const board = view.phase === 'heatResult' || view.phase === 'finalResult' || view.phase === 'over'

  return (
    <div className="relative flex h-full w-full flex-col gap-[1.5cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption shrink-0 text-round-line font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {heatLine(view)} · {HINT}
      </p>
      {board ? (
        <HeatBoard
          key={moment?.id}
          view={view}
          large
          popping={effect?.type === 'heatOver' || effect?.type === 'raceOver'}
        />
      ) : (
        <Lanes view={view} size="large" popping={finished} />
      )}
      {!board && view.mode === 'relay' && (
        <ul className="flex shrink-0 flex-wrap gap-x-[4cqmin] text-round-detail">
          {view.lanes.map((lane) => (
            <li
              key={lane.owner}
              className={lane.team === 'RED' ? 'text-team-red' : 'text-team-blue'}
            >
              {relayLine(lane)}
            </li>
          ))}
        </ul>
      )}
      {view.phase === 'countdown' && (
        <p
          aria-live="assertive"
          className="show-number absolute inset-0 m-auto flex items-center justify-center font-display text-[30cqmin] text-gold"
        >
          {view.countdown}
        </p>
      )}
    </div>
  )
}
