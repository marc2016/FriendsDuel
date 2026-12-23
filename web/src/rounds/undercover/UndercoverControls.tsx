import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { UndercoverView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'

type Control = 'vote' | 'guess' | 'accept'

/** The vote, the guess of the spy and the acceptance of it; a large screen has them in the bar. */
export function UndercoverControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const view = content as UndercoverView
  const [lastUsed, setLastUsed] = useState<Control | null>(null)
  const problemAt = (control: Control) => (lastUsed === control ? problem : undefined)
  const canSuggest = allowedActions.includes('SUGGEST')
  const voteProblem = view.phase === 'voting' && problemAt('vote')
  const acceptProblem = view.reveal && problemAt('accept')
  return (
    <>
      {view.phase === 'voting' && canSuggest && (
        <ul aria-label="Abstimmung" className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
          {view.players
            .filter((player) => player.number !== view.ownNumber)
            .map((player) => (
              <li key={player.number}>
                <Button
                  variant="secondary"
                  className="w-full"
                  data-team={player.team}
                  onClick={() => {
                    setLastUsed('vote')
                    act('SUGGEST', { choice: player.number })
                  }}
                >
                  {player.nickname}
                </Button>
              </li>
            ))}
        </ul>
      )}
      {voteProblem && <Problem>{voteProblem}</Problem>}
      {view.phase === 'guessing' && canSuggest && (
        <div className="studio-bar-suggestion">
          <AnswerField
            placeholder="Wort der Mehrheit"
            maxLength={40}
            view={view}
            label="Wort der Mehrheit"
            submitLabel="Raten"
            onSubmit={(text) => {
              setLastUsed('guess')
              act('SUGGEST', { text })
            }}
            problem={problemAt('guess')}
          />
        </div>
      )}
      {view.reveal && allowedActions.includes('ACCEPT_ANSWER') && (
        <Button
          onClick={() => {
            setLastUsed('accept')
            act('ACCEPT_ANSWER')
          }}
        >
          Tipp anerkennen
        </Button>
      )}
      {acceptProblem && <Problem>{acceptProblem}</Problem>}
    </>
  )
}
