import type { SurveyBoardView } from '@/generated/messages'
import { Board } from '@/rounds/surveyBoard/Board'
import { Front } from '@/rounds/surveyBoard/Front'
import { LastResult } from '@/rounds/surveyBoard/LastResult'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'

export function Scene({ view }: { view: SurveyBoardView }) {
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
      <Board slots={view.slots} />
      <div className="flex flex-wrap justify-between gap-x-[1em] gap-y-[0.25em] font-semibold">
        <span>Topf: {view.pot}</span>
        <span>Strikes: {view.strikes}</span>
        {view.controlTeam && <span>Kontrolle: Team {TEAM_NAMES[view.controlTeam]}</span>}
      </div>
    </>
  )
}
