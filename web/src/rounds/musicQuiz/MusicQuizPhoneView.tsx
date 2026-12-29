import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { MusicQuizView } from '@/generated/messages'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Equalizer } from '@/rounds/musicQuiz/Equalizer'
import { SoundSwitch, SoundUnlock } from '@/rounds/musicQuiz/SoundControls'
import { Confusions, Cover, DeezerSource, WinnerLine } from '@/rounds/musicQuiz/SongReveal'
import { StageMeter } from '@/rounds/musicQuiz/StageMeter'
import { WrongAnswers } from '@/rounds/musicQuiz/WrongAnswers'
import { pointsText, whatCounts } from '@/rounds/musicQuiz/texts'
import { useSnippetPlayer } from '@/rounds/musicQuiz/useSnippetPlayer'
import { useSoundOnThisDevice } from '@/rounds/musicQuiz/useSoundOnThisDevice'

export const SNIPPET_FAILED = 'Der Ausschnitt kann gerade nicht geladen werden.'

export function MusicQuizPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as MusicQuizView
  const [soundOn, setSoundOn] = useSoundOnThisDevice(view)
  const sound = useSnippetPlayer(view, soundOn)
  useStage3dDetail({ soundOn, snippetFailed: sound.snippet === 'failed' })
  if (view.phase === 'unavailable' || view.songCount === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="font-semibold">{view.notice ?? 'Die Runde ist vorbei.'}</p>
        <p>Punkte dieser Runde: {pointsText(view.roundPoints)}</p>
      </div>
    )
  }
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 md:gap-2">
      <SoundUnlock sound={sound} soundOn={soundOn} />
      {view.stage > 0 && (
        <p className="text-center font-display text-gold">
          Stufe {view.stage} · {view.points} Punkte
        </p>
      )}
      {view.reveal ? (
        <PhoneReveal view={view} allowedActions={allowedActions} act={act} problem={problem} />
      ) : (
        <>
          <PhoneStage view={view} snippetFailed={sound.snippet === 'failed'} />
          <StageMeter stage={view.stage} className="text-[0.875em]" />
          <p className="text-center text-[0.875em] text-muted-foreground">
            {whatCounts(view.answers)}
          </p>
        </>
      )}
      <WrongAnswers
        view={view}
        accepted={view.reveal?.accepted ?? null}
        className="text-[0.875em]"
      />
      {view.lockedOut.length > 0 && !view.reveal && (
        <p className="text-[0.875em] text-muted-foreground">
          Gesperrt für dieses Lied: {view.lockedOut.join(', ')}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Punkte dieser Runde: {pointsText(view.roundPoints)}
        </p>
        <SoundSwitch soundOn={soundOn} onChange={setSoundOn} />
      </div>
    </div>
  )
}

function PhoneStage({ view, snippetFailed }: { view: MusicQuizView; snippetFailed: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 py-1 text-center">
      <Equalizer active={view.phase === 'playing'} className="h-16 w-full md:h-10" />
      <p className="font-display text-[1.25em] uppercase">{stageText(view)}</p>
      {snippetFailed && view.phase !== 'answering' && (
        <p role="status" className="text-[0.875em] text-team-red-soft">
          {SNIPPET_FAILED}
        </p>
      )}
    </div>
  )
}

function stageText(view: MusicQuizView) {
  switch (view.phase) {
    case 'loading':
      return view.firstSong ? 'Gleich geht es los' : 'Gleich kommt der Ausschnitt'
    case 'playing':
      return 'Erkannt? Buzzern!'
    case 'answering':
      return `${view.answering} antwortet …`
    default:
      return ''
  }
}

function PhoneReveal({
  view,
  allowedActions,
  act,
  problem,
}: Pick<PhoneViewProps, 'allowedActions' | 'act' | 'problem'> & { view: MusicQuizView }) {
  const reveal = view.reveal!
  const [accepting, setAccepting] = useState<number>()
  const mayAccept = allowedActions.includes('ACCEPT_ANSWER')
  return (
    <section aria-label="Auflösung" className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Cover reveal={reveal} className="w-24 shrink-0" />
        <div className="flex min-w-0 flex-col">
          <h2 className="font-display text-[1.4em] leading-tight wrap-anywhere text-gold">
            {reveal.title}
          </h2>
          <p className="font-semibold wrap-anywhere">{reveal.artist}</p>
          <p className="text-muted-foreground">{reveal.year}</p>
        </div>
      </div>
      <p className="panel-lit px-3 py-1 text-center">
        <WinnerLine view={view} reveal={reveal} />
      </p>
      <Confusions reveal={reveal} className="text-[0.875em]" />
      {mayAccept && (
        <div className="flex flex-col gap-2">
          <p className="text-[0.875em]">Zu Unrecht abgelehnt? Du kannst eine Antwort anerkennen:</p>
          {view.wrongAnswers.map(({ player, text, points }, index) =>
            text === null ? null : (
              <div key={index} className="flex flex-col gap-1">
                <Button
                  type="button"
                  data-stage-spot={`accept-${index}`}
                  variant="secondary"
                  onClick={() => {
                    setAccepting(index)
                    act('ACCEPT_ANSWER', { choice: index })
                  }}
                >
                  „{text}“ von {player} anerkennen ({points} P)
                </Button>
                {problem && accepting === index && (
                  <p role="alert" className="text-[0.875em] text-team-red-soft">
                    {problem}
                  </p>
                )}
              </div>
            ),
          )}
        </div>
      )}
      <DeezerSource reveal={reveal} className="text-[0.75em]" />
    </section>
  )
}
