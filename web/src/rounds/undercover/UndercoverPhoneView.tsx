import type { UndercoverView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { roomAboveHeads, useFiguresShown } from '@/lib/roomAboveHeads'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'
import { ClueList } from '@/rounds/undercover/ClueList'
import { Reveal } from '@/rounds/undercover/Reveal'
import { asVote, pointsOfBothTeams } from '@/rounds/undercover/teams'
import { UndercoverControls } from '@/rounds/undercover/UndercoverControls'
import { WordCard } from '@/rounds/undercover/WordCard'

export function UndercoverPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as UndercoverView
  const wide = useWideScreen()
  const figuresShown = useFiguresShown()
  if (view.passCount === 0) {
    return <p>Undercover braucht mindestens 4 Spieler und Wortpaare im Katalog.</p>
  }
  const cluesAboveHeads = figuresShown && roomAboveHeads(view.players)
  const self = view.players.find((player) => player.number === view.ownNumber)?.nickname
  const instruction = instructionFor(view, self, allowedActions.includes('SUGGEST'))
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 md:gap-2">
      {view.clueRound !== null && (
        <p className="text-center text-sm text-muted-foreground">
          Hinweisrunde {view.clueRound} von {view.clueRounds}
        </p>
      )}
      {view.ownWord !== null && view.phase !== 'revealing' && <WordCard word={view.ownWord} />}
      {instruction && (
        <p className="text-center text-lg leading-tight font-semibold md:text-xl">{instruction}</p>
      )}
      {view.phase === 'voting' && view.ownVote !== null && (
        <p className="text-center">Du hast für {view.ownVote} gestimmt.</p>
      )}
      {view.suspense && (
        <UncoveredAnswers suspense={view.suspense} label="Stimmen" shown={asVote} />
      )}
      {view.reveal && <Reveal reveal={view.reveal} />}
      {!wide && (
        <UndercoverControls
          content={content}
          allowedActions={allowedActions}
          act={act}
          problem={problem}
        />
      )}
      {view.phase !== 'revealing' &&
        !view.suspense &&
        view.clues.length > 0 &&
        !cluesAboveHeads && <ClueList view={view} />}
      {view.reveal && (
        <p className="text-center text-sm text-muted-foreground">
          Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
        </p>
      )}
    </div>
  )
}

function instructionFor(view: UndercoverView, self: string | undefined, canSuggest: boolean) {
  switch (view.phase) {
    case 'reading':
      return 'Merk dir dein Wort!'
    case 'clue':
      return view.atClue === self
        ? 'Du bist dran: Gib einen Hinweis zu deinem Wort.'
        : `${view.atClue} ist dran.`
    case 'voting':
      return 'Wer ist der Spion?'
    case 'suspense':
      return 'Wen habt ihr im Verdacht?'
    case 'guessing':
      return canSuggest
        ? 'Du bist entlarvt! Welches Wort hatte die Mehrheit?'
        : `${view.unmasked} ist entlarvt und rät.`
    default:
      return null
  }
}
