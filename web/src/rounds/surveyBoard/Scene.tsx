import type { SurveyBoardView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { Board } from '@/rounds/surveyBoard/Board'
import { Front } from '@/rounds/surveyBoard/Front'
import { LastResult } from '@/rounds/surveyBoard/LastResult'
import { PotWon } from '@/rounds/surveyBoard/PotWon'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

export function Scene({ view }: { view: SurveyBoardView }) {
  const struck = useLatestEffect('struck')
  if (view.questionCount === 0) {
    return <p>Der Fragenkatalog hatte keine Frage für diese Runde.</p>
  }
  return (
    <>
      <h2 className="text-center text-xl leading-tight font-bold wrap-anywhere md:text-3xl">
        {view.question}
      </h2>
      <div className="flex flex-col gap-x-6 gap-y-1 md:flex-row md:flex-wrap md:gap-y-[inherit] md:items-center md:justify-center">
        <Front view={view} />
        <LastResult
          result={view.lastResult}
          className="min-h-[1.5em] text-center font-semibold wrap-anywhere md:min-h-0"
        />
      </div>
      <PotWon />
      <Board slots={view.slots} />
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-center md:gap-x-[3em]">
        <div className="board-stats flex flex-wrap justify-between gap-x-[1em] gap-y-[0.25em] text-sm font-semibold md:gap-x-[3em]">
          <span>Topf: {view.pot}</span>
          <span key={struck?.id ?? 'no strike'} className={cn(struck && 'motion-safe:animate-pop')}>
            Strikes: {view.strikes}
          </span>
          {view.controlTeam && <span>Kontrolle: Team {TEAM_NAMES[view.controlTeam]}</span>}
          {view.stealingTeam && <span>Klaut: Team {TEAM_NAMES[view.stealingTeam]}</span>}
        </div>
        {(view.phase === 'REVEAL' || view.phase === 'DONE') && (
          <p className="text-center text-sm text-muted-foreground">
            Punkte dieser Runde: {TEAM_NAMES.RED} {view.roundPoints.RED} · {TEAM_NAMES.BLUE}{' '}
            {view.roundPoints.BLUE}
          </p>
        )}
      </div>
    </>
  )
}
