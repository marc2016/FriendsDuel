import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { UndercoverView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { ClueList } from '@/rounds/undercover/ClueList'
import { Reveal } from '@/rounds/undercover/Reveal'
import { pointsOfBothTeams } from '@/rounds/undercover/teams'
import { WordCard } from '@/rounds/undercover/WordCard'

type Control = 'vote' | 'guess' | 'accept'

export function UndercoverPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as UndercoverView
  const [lastUsed, setLastUsed] = useState<Control | null>(null)
  if (view.passCount === 0) {
    return <p>Undercover braucht mindestens 4 Spieler und Wortpaare im Katalog.</p>
  }
  const self = view.players.find((player) => player.number === view.ownNumber)?.nickname
  const problemAt = (control: Control) => (lastUsed === control ? problem : undefined)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Wortpaar {view.passNumber} von {view.passCount}
        {view.clueRound !== null && ` · Hinweisrunde ${view.clueRound} von ${view.clueRounds}`}
      </p>
      {view.ownWord !== null && view.phase !== 'revealing' && <WordCard word={view.ownWord} />}
      {view.phase === 'reading' && <p className="font-semibold">Merk dir dein Wort!</p>}
      {view.phase === 'clue' && (
        <p className="font-semibold">
          {view.atClue === self
            ? 'Du bist dran: Gib einen Hinweis zu deinem Wort.'
            : `${view.atClue} ist dran.`}
        </p>
      )}
      {view.phase === 'voting' && (
        <Voting
          view={view}
          self={self}
          canVote={allowedActions.includes('SUGGEST')}
          onVote={(number) => {
            setLastUsed('vote')
            act('SUGGEST', { choice: number })
          }}
          problem={problemAt('vote')}
        />
      )}
      {view.phase === 'guessing' &&
        (allowedActions.includes('SUGGEST') ? (
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Du bist entlarvt! Welches Wort hatte die Mehrheit?</p>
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
        ) : (
          <p className="font-semibold">{view.unmasked} ist entlarvt und rät.</p>
        ))}
      {view.reveal && (
        <>
          <Reveal reveal={view.reveal} />
          {allowedActions.includes('ACCEPT_ANSWER') && (
            <Button
              onClick={() => {
                setLastUsed('accept')
                act('ACCEPT_ANSWER')
              }}
            >
              Tipp anerkennen
            </Button>
          )}
          {problemAt('accept') && <Problem>{problemAt('accept')!}</Problem>}
        </>
      )}
      {view.phase !== 'revealing' && view.clues.length > 0 && <ClueList view={view} />}
      <p className="panel-quiet rounded-lg px-[0.75em] py-[0.25em] font-semibold">
        Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
      </p>
    </div>
  )
}

type VotingProps = {
  view: UndercoverView
  self: string | undefined
  canVote: boolean
  onVote: (number: number) => void
  problem?: string
}

function Voting({ view, self, canVote, onVote, problem }: VotingProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">Wer ist der Spion?</p>
      {canVote ? (
        <ul aria-label="Abstimmung" className="grid grid-cols-2 gap-2">
          {view.players
            .filter((player) => player.nickname !== self)
            .map((player) => (
              <li key={player.number}>
                <Button
                  variant="secondary"
                  className="w-full"
                  data-team={player.team}
                  onClick={() => onVote(player.number)}
                >
                  {player.nickname}
                </Button>
              </li>
            ))}
        </ul>
      ) : (
        view.ownVote !== null && <p>Du hast für {view.ownVote} gestimmt.</p>
      )}
      {problem && <Problem>{problem}</Problem>}
      <p className="text-[0.875em]">
        Abgestimmt: {view.voted.length === 0 ? 'noch niemand' : view.voted.join(', ')}
      </p>
    </div>
  )
}
