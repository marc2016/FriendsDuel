import type { StackingTowerView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { LiveTower } from '@/rounds/stackingTower/LiveTower'
import { ResultBoard } from '@/rounds/stackingTower/ResultBoard'
import {
  EXPLANATION,
  LOOK_AT_PHONE,
  TEAM_NAMES,
  heightLine,
} from '@/rounds/stackingTower/stackingTowerText'

export function StackingTowerSpectatorView({ content, signalAt = null }: SpectatorViewProps) {
  const view = content as StackingTowerView
  const result = view.phase === 'result' || view.phase === 'over'
  return (
    <div className="relative grid h-full w-full grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)] gap-[2cqmin] overflow-hidden p-[2cqmin]">
      {view.towers.map((tower) => (
        <section
          key={tower.team}
          aria-label={`Turm ${TEAM_NAMES[tower.team]}`}
          className={cn(
            'panel flex min-h-0 flex-col gap-[1cqmin] p-[1.5cqmin]',
            tower.team === 'BLUE' && 'col-start-3',
          )}
        >
          <p
            className={cn(
              'font-display text-round-label uppercase',
              tower.team === 'RED' ? 'text-team-red' : 'text-team-blue',
            )}
          >
            {TEAM_NAMES[tower.team]} {heightLine(tower)}
          </p>
          <div className="min-h-0 flex-1">
            <LiveTower view={view} tower={tower} signalAt={signalAt} size="large" />
          </div>
          <p className="text-round-detail">
            {tower.atTurn && !result ? `am Zug: ${tower.atTurn}` : '\u00a0'}
          </p>
        </section>
      ))}
      <div className="col-start-2 row-start-1 flex min-h-0 flex-col gap-[2cqmin] text-center">
        <p className="stage-caption text-round-line font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Minispiel · Stapelturm
        </p>
        <p className="panel flex flex-1 items-center p-[1.5cqmin] text-round-detail">
          {EXPLANATION}
        </p>
        <p className="panel p-[1.5cqmin] text-round-detail text-gold">{LOOK_AT_PHONE}</p>
      </div>
      {result && (
        <div className="absolute inset-x-[20%] top-[25%]">
          <ResultBoard view={view} large />
        </div>
      )}
    </div>
  )
}
