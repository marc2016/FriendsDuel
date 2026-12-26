import { OwnAnswer, OwnQuestion } from '@/components/OwnWallTexts'
import type { MajorityGameView } from '@/generated/messages'
import { AnswerGroups } from '@/rounds/majorityGame/AnswerGroups'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'

export function MajorityGamePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as MajorityGameView
  if (view.questionCount === 0) {
    return <p>Der Katalog hatte keine Frage für diese Runde.</p>
  }
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
      <OwnQuestion revealed={view.reveal !== null}>{view.question}</OwnQuestion>
      {view.suspense && <UncoveredAnswers suspense={view.suspense} label="Antworten" />}
      {!view.reveal && !view.suspense && view.ownAnswer !== null && (
        <OwnAnswer label="Deine Antwort">{view.ownAnswer}</OwnAnswer>
      )}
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
      {view.reveal && (
        <p className="text-center text-sm text-muted-foreground">
          Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
        </p>
      )}
    </div>
  )
}
