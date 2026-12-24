import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { WhoAmIView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'
import { VOTE_NAMES, VOTES_IN_ORDER } from '@/rounds/whoAmI/votes'

/**
 * The vote, or at the own turn one field for the question and the guess; sent empty, it says that the
 * question was asked out loud. A large screen has them in the bar.
 */
export function WhoAmIControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const view = content as WhoAmIView
  const own = view.players.find((player) => player.nickname === view.you)
  const canVote = view.turn?.phase === 'VOTING' && allowedActions.includes('SUGGEST')
  // With all questions used, the last guess goes into the answer field of the page.
  const canAsk = allowedActions.includes('ANSWER') && own !== undefined && own.questionsLeft > 0
  const voteProblem = canVote && problem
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
        <div className="studio-bar-question">
          <AnswerField
            label="Frage oder Tipp"
            placeholder="Frage oder Tipp"
            maxLength={120}
            submitLabel="Fragen"
            emptyLabel="Laut gefragt"
            second={{
              label: 'Ich weiß es!',
              onSubmit: (text) => act('ANSWER', { choice: 2, text }),
            }}
            view={content}
            onSubmit={(text) => act('ANSWER', text === '' ? { choice: 1 } : { text })}
            problem={problem}
            large
          />
        </div>
      )}
    </>
  )
}
