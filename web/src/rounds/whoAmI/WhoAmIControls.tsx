import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { WhoAmIView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'
import { VOTE_NAMES, VOTES_IN_ORDER } from '@/rounds/whoAmI/votes'

type Control = 'asked' | 'guess'

/** The vote, or „Frage gestellt“ and the guess at the own turn; a large screen has them in the bar. */
export function WhoAmIControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const view = content as WhoAmIView
  const [lastUsed, setLastUsed] = useState<Control | null>(null)
  const problemAt = (control: Control) => (lastUsed === control ? problem : undefined)
  const own = view.players.find((player) => player.nickname === view.you)
  const canVote = view.turn?.phase === 'VOTING' && allowedActions.includes('SUGGEST')
  // With all questions used, the last guess goes into the answer field of the page.
  const canAsk = allowedActions.includes('ANSWER') && own !== undefined && own.questionsLeft > 0
  const voteProblem = canVote && problem
  const askedProblem = canAsk && problemAt('asked')
  return (
    <>
      {canVote && (
        <div className="grid grid-cols-3 gap-2">
          {VOTES_IN_ORDER.map((vote, choice) => (
            <Button key={vote} size="lg" onClick={() => act('SUGGEST', { choice })}>
              {VOTE_NAMES[vote]}
            </Button>
          ))}
        </div>
      )}
      {voteProblem && <Problem>{voteProblem}</Problem>}
      {canAsk && (
        <>
          <Button
            onClick={() => {
              setLastUsed('asked')
              act('ANSWER', { choice: 1 })
            }}
          >
            Frage gestellt
          </Button>
          {askedProblem && <Problem>{askedProblem}</Problem>}
          <div className="studio-bar-suggestion">
            <AnswerField
              label="Tipp"
              placeholder="Dein Tipp"
              maxLength={60}
              submitLabel="Tipp abgeben"
              view={content}
              onSubmit={(text) => {
                setLastUsed('guess')
                act('ANSWER', { choice: 2, text })
              }}
              problem={problemAt('guess')}
            />
          </div>
        </>
      )}
    </>
  )
}
