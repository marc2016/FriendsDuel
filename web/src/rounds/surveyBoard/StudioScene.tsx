import type { SurveyBoardView } from '@/generated/messages'
import { StudioBoard } from '@/rounds/surveyBoard/Board'
import { LastResult } from '@/rounds/surveyBoard/LastResult'
import { PhaseBadge } from '@/rounds/surveyBoard/PhaseBadge'
import { PotCounter } from '@/rounds/surveyBoard/PotCounter'
import { PotWon } from '@/rounds/surveyBoard/PotWon'
import { StrikeFlash } from '@/rounds/surveyBoard/StrikeFlash'
import { StrikeSlots } from '@/rounds/surveyBoard/StrikeSlots'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'
import { Versus } from '@/rounds/surveyBoard/Versus'

// The survey board as a show on the TV. Who is at turn and the scores stay with the frame.
export function StudioScene({ view }: { view: SurveyBoardView }) {
  if (view.questionCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[6cqmin]">
        Der Fragenkatalog hatte keine Frage für diese Runde.
      </p>
    )
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-[2cqmin]">
        <p className="text-[2.4cqmin] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Frage {view.questionNumber} von {view.questionCount}
        </p>
        <Versus view={view} />
        <div className="flex justify-end">
          <PhaseBadge view={view} />
        </div>
      </div>
      <h2 className="line-clamp-3 shrink-0 rounded-[2cqmin] border-y-[0.4cqmin] border-gold/80 bg-ink/75 px-[3cqmin] py-[1.4cqmin] text-center font-display text-[5.6cqmin] leading-[1.15] tracking-wide wrap-anywhere text-white shadow-[0_0_3cqmin_rgb(255_200_61/0.25)]">
        {view.question}
      </h2>
      <div className="min-h-0 flex-1">
        <StudioBoard slots={view.slots} />
      </div>
      <div className="flex h-[5.4cqmin] shrink-0 items-center justify-center">
        <LastResult
          result={view.lastResult}
          className="max-w-full truncate rounded-full border-[0.3cqmin] border-gold/60 bg-ink/85 px-[2.6cqmin] py-[0.5cqmin] text-[2.8cqmin] font-semibold empty:hidden data-[outcome=ACCEPTED]:border-gold data-[outcome=ACCEPTED]:text-gold data-[outcome=HIT]:border-gold data-[outcome=HIT]:text-gold data-[outcome=STRIKE]:border-team-red data-[outcome=STRIKE]:text-team-red-soft data-[outcome=TIME_UP]:border-team-red data-[outcome=TIME_UP]:text-team-red-soft"
        />
      </div>
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-end gap-[2cqmin]">
        <StrikeSlots strikes={view.strikes} />
        <PotCounter view={view} />
        <p className="self-end text-right text-[2.2cqmin] text-muted-foreground">
          Punkte dieser Runde: {TEAM_NAMES.RED} {view.roundPoints.RED} · {TEAM_NAMES.BLUE}{' '}
          {view.roundPoints.BLUE}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-[4cqmin]">
        <PotWon className="rounded-[2cqmin] border-[0.5cqmin] border-ink px-[4cqmin] py-[2cqmin] text-[6.5cqmin] leading-tight shadow-[0_0_6cqmin_rgb(255_200_61/0.7),0_0.8cqmin_0_var(--ink)]" />
      </div>
      <StrikeFlash />
    </>
  )
}
