import { InBar } from '@/components/InBar'
import type { StackingTowerView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { DropButton } from '@/rounds/stackingTower/DropButton'
import { LiveTower, useTowerSwing } from '@/rounds/stackingTower/LiveTower'
import { ResultBoard } from '@/rounds/stackingTower/ResultBoard'
import { TEAM_NAMES, heightLine, waitingLine } from '@/rounds/stackingTower/stackingTowerText'

export function StackingTowerPhoneView({
  content,
  allowedActions,
  act,
  signalAt = null,
}: PhoneViewProps) {
  const view = content as StackingTowerView
  const own = view.towers.find((tower) => tower.team === view.myTeam) ?? view.towers[0]
  const other = view.towers.find((tower) => tower !== own) ?? view.towers[1]
  const atTurn = own.atTurn === view.me && own.swing !== null
  const mayDrop = atTurn && allowedActions.includes('BUZZ')
  const ownSwing = useTowerSwing(view, own, signalAt)

  if (view.phase === 'result' || view.phase === 'over') {
    return <ResultBoard view={view} />
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-xl" aria-live="polite">
        {view.phase === 'countdown'
          ? 'Gleich geht es los'
          : atTurn
            ? 'Stapelturm · Du bist dran'
            : `Stapelturm · ${waitingLine(own, view.me)}`}
      </p>
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,1fr)] items-end gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <p className={cn('text-sm', own.team === 'RED' ? 'text-team-red' : 'text-team-blue')}>
            {TEAM_NAMES[own.team]} · {heightLine(own)}
          </p>
          <LiveTower view={view} tower={own} signalAt={signalAt} size="small" swing={ownSwing} />
        </div>
        <div className="flex flex-col gap-1">
          <p
            className={cn(
              'text-xs md:text-sm',
              other.team === 'RED' ? 'text-team-red' : 'text-team-blue',
            )}
          >
            {TEAM_NAMES[other.team]} · {heightLine(other)}
          </p>
          <LiveTower view={view} tower={other} signalAt={signalAt} size="small" />
        </div>
      </div>
      {atTurn && own.swing && (
        <InBar>
          <DropButton
            key={own.swing.number}
            number={own.swing.number}
            enabled={mayDrop && ownSwing.swinging}
            durationAt={ownSwing.durationAt}
            act={act}
          />
        </InBar>
      )}
    </div>
  )
}
