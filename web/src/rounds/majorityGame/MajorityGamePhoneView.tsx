import { useId } from 'react'
import type { MajorityGameView } from '@/generated/messages'
import { AnswerGroups } from '@/rounds/majorityGame/AnswerGroups'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function MajorityGamePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as MajorityGameView
  const answeredId = useId()
  if (view.questionCount === 0) {
    return <p>Der Katalog hatte keine Frage für diese Runde.</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Frage {view.questionNumber} von {view.questionCount}
      </p>
      <h2 className="text-[1.25em] font-extrabold wrap-anywhere">{view.question}</h2>
      {view.ownAnswer !== null && (
        <p className="font-semibold wrap-anywhere">Deine Antwort: {view.ownAnswer}</p>
      )}
      <p id={answeredId} className="font-semibold">
        Geantwortet
      </p>
      <ul aria-labelledby={answeredId} className="flex flex-wrap gap-2">
        {view.answered.map((nickname) => (
          <li key={nickname} className="panel-quiet rounded-lg px-[0.75em] py-[0.25em]">
            {nickname}
          </li>
        ))}
      </ul>
      {view.reveal && (
        <AnswerGroups
          reveal={view.reveal}
          ownAnswer={view.ownAnswer}
          onTap={
            allowedActions.includes('ACCEPT_ANSWER')
              ? (group) => act('ACCEPT_ANSWER', { choice: group })
              : undefined
          }
          problem={problem}
        />
      )}
      <p className="font-semibold">Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}</p>
    </div>
  )
}
