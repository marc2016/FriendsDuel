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
      <p className="text-[0.875em] text-muted-foreground">
        Frage {view.questionNumber} von {view.questionCount}
      </p>
      <h2 className="text-[1.25em] font-extrabold wrap-anywhere">{view.question}</h2>
      <Front view={view} />
      <LastResult result={view.lastResult} />
      <PotWon />
      <Board slots={view.slots} />
      <div className="board-stats flex flex-wrap justify-between gap-x-[1em] gap-y-[0.25em] font-semibold">
        <span>Topf: {view.pot}</span>
        <span key={struck?.id ?? 'no strike'} className={cn(struck && 'motion-safe:animate-pop')}>
          Strikes: {view.strikes}
        </span>
        {view.controlTeam && <span>Kontrolle: Team {TEAM_NAMES[view.controlTeam]}</span>}
        {view.stealingTeam && <span>Klaut: Team {TEAM_NAMES[view.stealingTeam]}</span>}
      </div>
      <p className="font-semibold">
        Punkte dieser Runde: {TEAM_NAMES.RED} {view.roundPoints.RED} · {TEAM_NAMES.BLUE}{' '}
        {view.roundPoints.BLUE}
      </p>
    </>
  )
}
