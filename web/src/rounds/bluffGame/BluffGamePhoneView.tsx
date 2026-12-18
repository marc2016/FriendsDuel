import { Problem } from '@/components/Problem'
import type { BluffGameView } from '@/generated/messages'
import { Ballot } from '@/rounds/bluffGame/Ballot'
import { PlayersDone } from '@/rounds/bluffGame/PlayersDone'
import { pointsOfBothTeams } from '@/rounds/bluffGame/teams'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function BluffGamePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as BluffGameView
  if (view.questionCount === 0) {
    return <p>Der Katalog hatte keine Frage für diese Runde.</p>
  }
  if (view.phase === 'over') {
    return (
      <p className="font-semibold">Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}</p>
    )
  }
  const canVote = allowedActions.includes('SUGGEST')
  const { reveal } = view
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Frage {view.questionNumber} von {view.questionCount}
      </p>
      <h2 className="text-[1.25em] font-extrabold wrap-anywhere">{view.question}</h2>
      {view.phase === 'bluffing' && (
        <>
          {view.ownHint && (
            <p role="status" className="panel-lit rounded-lg px-[0.75em] py-[0.4em] font-semibold">
              {view.ownHint}
            </p>
          )}
          {view.ownBluff !== null ? (
            <p className="font-semibold">
              Dein Bluff: <span className="text-gold">{view.ownBluff}</span>
            </p>
          ) : (
            !view.ownHint && (
              <p className="text-[0.875em]">
                Erfinde eine Antwort, die so echt klingt, dass andere darauf hereinfallen.
              </p>
            )
          )}
          <p className="font-semibold">Geblufft</p>
          <PlayersDone view={view} />
        </>
      )}
      {view.phase === 'voting' && (
        <>
          <p className="font-semibold">
            {canVote ? 'Welche Antwort ist wahr?' : 'Deine Stimme ist abgegeben.'}
          </p>
          <Ballot
            view={view}
            onChoose={canVote ? (number) => act('SUGGEST', { choice: number }) : undefined}
          />
          {problem && <Problem>{problem}</Problem>}
          <p className="font-semibold">Abgestimmt</p>
          <PlayersDone view={view} />
        </>
      )}
      {reveal && (
        <>
          <p className="font-semibold">{stepText(reveal.step)}</p>
          <Ballot view={view} popKey={reveal.step} />
          {reveal.truth !== null && (
            <>
              {reveal.hitTruth && reveal.hitTruth.length > 0 && (
                <p className="text-[0.875em]">
                  Beim Bluffen die Lösung getroffen: {reveal.hitTruth.join(', ')}
                </p>
              )}
              <p className="text-[0.875em]">
                Punkte dieser Frage: {pointsOfBothTeams(reveal.points ?? {})}
              </p>
              <p className="text-[0.75em] text-muted-foreground">Quelle: {reveal.source}</p>
            </>
          )}
        </>
      )}
      <p className="panel-quiet rounded-lg px-[0.75em] py-[0.25em] font-semibold">
        Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
      </p>
    </div>
  )
}

export function stepText(step: number) {
  return step === 1
    ? 'Wer hat was gewählt?'
    : step === 2
      ? 'Wer hat was erfunden?'
      : 'Die Wahrheit!'
}
