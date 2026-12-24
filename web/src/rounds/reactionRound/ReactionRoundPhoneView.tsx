import type { ReactionRoundResult, ReactionRoundView } from '@/generated/messages'
import { Ranking, winnersLine } from '@/rounds/reactionRound/Ranking'
import { ReactionButton } from '@/rounds/reactionRound/ReactionButton'
import { cn } from '@/lib/utils'
import { WinnersPodium } from '@/rounds/reactionRound/WinnersPodium'
import { heatLine, pointsOfBothTeams } from '@/rounds/reactionRound/reactionTimes'
import type { PhoneViewProps } from '@/rounds/roundTypes'

/** The three fastest stand on the podium, everybody else in the list below it. */
function Result({ result }: { result: ReactionRoundResult }) {
  const fastest = result.ranking.filter(({ outcome }) => outcome === 'TIME').slice(0, 3)
  return (
    <>
      {fastest.length > 0 && <WinnersPodium fastest={fastest} points={result.points} />}
      <Ranking
        result={result}
        from={fastest.length}
        className={cn(result.ranking.length > 7 && 'max-md:text-sm md:grid-cols-2')}
      />
    </>
  )
}

export function ReactionRoundPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt = null,
}: PhoneViewProps) {
  const view = content as ReactionRoundView
  return (
    <div className="flex flex-col gap-3">
      <p className="flex justify-between gap-2 text-[0.875em] text-muted-foreground">
        <span>{heatLine(view)}</span>
        <span>Runde: {pointsOfBothTeams(view.roundPoints)}</span>
      </p>
      {view.phase === 'waiting' && (
        <>
          <ReactionButton
            heat={String(view.heatNumber)}
            signalAt={signalAt}
            ownPress={view.ownPress}
            mayPress={allowedActions.includes('BUZZ')}
            act={act}
          />
          {problem && (
            <p role="alert" className="text-center text-destructive">
              {problem}
            </p>
          )}
        </>
      )}
      {view.result && (
        <>
          <p className="panel-lit rounded-lg px-[0.75em] py-[0.25em] text-center font-semibold">
            {winnersLine(view.result)}
          </p>
          <Result result={view.result} />
        </>
      )}
      {view.phase === 'over' && <p className="text-center">Die Reaktionsrunde ist vorbei.</p>}
    </div>
  )
}
