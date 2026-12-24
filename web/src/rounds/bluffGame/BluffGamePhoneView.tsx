import { OwnAnswer, OwnQuestion } from '@/components/OwnWallTexts'
import { Problem } from '@/components/Problem'
import type { BluffGameView } from '@/generated/messages'
import { Ballot } from '@/rounds/bluffGame/Ballot'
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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
      <OwnQuestion revealed={view.phase !== 'bluffing'}>{view.question}</OwnQuestion>
      {view.phase === 'bluffing' && (
        <>
          {view.ownHint && (
            <p role="status" className="panel-lit rounded-lg px-[0.75em] py-[0.4em] font-semibold">
              {view.ownHint}
            </p>
          )}
          {view.ownBluff !== null ? (
            <OwnAnswer label="Dein Bluff">{view.ownBluff}</OwnAnswer>
          ) : (
            !view.ownHint && (
              <p className="text-center md:text-lg">
                Erfinde eine Antwort, die so echt klingt, dass andere darauf hereinfallen.
              </p>
            )
          )}
        </>
      )}
      {view.phase === 'voting' && (
        <>
          <p className="text-center md:text-lg">
            {canVote ? 'Welche Antwort ist wahr?' : 'Deine Stimme ist abgegeben.'}
          </p>
          <Ballot
            view={view}
            ownScreen
            onChoose={canVote ? (number) => act('SUGGEST', { choice: number }) : undefined}
          />
          {problem && <Problem>{problem}</Problem>}
        </>
      )}
      {reveal && (
        <>
          <p className="text-center md:text-lg">{stepText(reveal.step)}</p>
          <Ballot view={view} ownScreen popKey={reveal.step} />
          {reveal.truth !== null && (
            <>
              {reveal.hitTruth && reveal.hitTruth.length > 0 && (
                <p className="text-center">
                  Beim Bluffen die Lösung getroffen: {reveal.hitTruth.join(', ')}
                </p>
              )}
              <p className="text-center">
                Punkte dieser Frage: {pointsOfBothTeams(reveal.points ?? {})}
              </p>
              <p className="text-center text-sm text-muted-foreground">Quelle: {reveal.source}</p>
            </>
          )}
        </>
      )}
      {reveal && (
        <p className="text-center text-sm text-muted-foreground">
          Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
        </p>
      )}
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
