import { useEffect } from 'react'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { ReactionRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { Ranking, winnersLine } from '@/rounds/reactionRound/Ranking'
import { heatLine, pointsOfBothTeams } from '@/rounds/reactionRound/reactionTimes'
import { useSignal } from '@/rounds/reactionRound/useSignal'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { usePlaySound } from '@/sound/playSound'

export function ReactionRoundSpectatorView({ content, signalAt = null }: SpectatorViewProps) {
  const view = content as ReactionRoundView
  const scored = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.roundType === 'reactionRound',
  )
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-round-line font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {heatLine(view)} · Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
      </p>
      {view.phase === 'waiting' && <SignalPanel heat={`${view.heatNumber}`} signalAt={signalAt} />}
      {view.result && (
        <>
          <p className="panel-lit shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1cqmin] text-center font-display text-round-answer">
            {winnersLine(view.result)}
          </p>
          <Ranking
            key={scored?.id}
            result={view.result}
            popping={scored !== undefined}
            className="min-h-0 flex-1 overflow-hidden text-round-tile"
          />
        </>
      )}
      {view.phase === 'over' && (
        <p className="m-auto text-center font-display text-[6cqmin]">
          Die Reaktionsrunde ist vorbei.
        </p>
      )}
    </div>
  )
}

function SignalPanel({
  heat,
  signalAt,
}: {
  heat: string
  signalAt: SpectatorViewProps['signalAt']
}) {
  const signal = useSignal(signalAt ?? null, heat)
  const playSound = usePlaySound()
  const shown = signal.shownAt !== null
  useEffect(() => {
    if (shown) {
      playSound('signal')
    }
  }, [shown, playSound])
  return (
    <>
      <div
        data-signal={shown ? 'on' : 'off'}
        className={cn(
          'flex min-h-0 flex-1 items-center justify-center rounded-[3cqmin] border-[0.8cqmin] border-(--outline) font-display uppercase',
          shown ? 'bg-gold text-[22cqmin] text-ink' : 'panel-quiet text-[12cqmin]',
        )}
      >
        {signalAt === null && !shown ? 'Angehalten' : shown ? 'JETZT!' : 'Warten …'}
      </div>
      <p className="shrink-0 text-center text-round-note text-muted-foreground">
        Das Signal kommt auch auf eurem Handy – schaut am besten dorthin.
      </p>
    </>
  )
}
