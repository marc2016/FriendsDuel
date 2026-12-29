import { useEffect } from 'react'
import type { MusicQuizView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { Equalizer } from '@/rounds/musicQuiz/Equalizer'
import { SNIPPET_FAILED } from '@/rounds/musicQuiz/MusicQuizPhoneView'
import { Confusions, Cover, DeezerSource, WinnerLine } from '@/rounds/musicQuiz/SongReveal'
import { StageMeter } from '@/rounds/musicQuiz/StageMeter'
import { WrongAnswers } from '@/rounds/musicQuiz/WrongAnswers'
import { pointsText, whatCounts } from '@/rounds/musicQuiz/texts'
import { useSnippetPlayer } from '@/rounds/musicQuiz/useSnippetPlayer'
import { rememberedSpectatorMuted } from '@/sound/spectatorMuted'

export function MusicQuizSpectatorView({ content }: SpectatorViewProps) {
  const view = content as MusicQuizView
  const sound = useSnippetPlayer(view, !rememberedSpectatorMuted())
  useUnlockOnAnyClick(sound.locked, sound.unlock)
  useStage3dDetail({ snippetFailed: sound.snippet === 'failed' })
  if (view.phase === 'unavailable' || view.songCount === 0) {
    return (
      <p className="m-auto p-[4cqmin] text-center font-display text-[6cqmin]">
        {view.notice ?? 'Die Runde ist vorbei.'}
      </p>
    )
  }
  const reveal = view.reveal
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-[3cqmin]">
        <p className="text-round-detail font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Lied {view.songNumber} von {view.songCount}
        </p>
        {view.stage > 0 && (
          <p className="show-number font-display text-round-tile text-gold">
            Stufe {view.stage} · {view.points} Punkte
          </p>
        )}
      </div>
      {reveal ? (
        <section
          aria-label="Auflösung"
          className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] content-center gap-[4cqmin] wide-wall:grid-cols-[auto_minmax(0,1fr)]"
        >
          <Cover
            reveal={reveal}
            className="max-h-full w-full self-start wide-wall:h-[62cqh] wide-wall:w-auto"
          />
          <div className="panel flex min-w-0 flex-col justify-center gap-[1.5cqmin] rounded-[2cqmin] p-[3cqmin] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none">
            <h2 className="font-display text-[8cqmin] leading-[1.05] wide-wall:text-[12cqmin] wrap-anywhere text-gold">
              {reveal.title}
            </h2>
            <p className="text-round-answer font-semibold wrap-anywhere">{reveal.artist}</p>
            <p className="text-round-tile text-muted-foreground">{reveal.year}</p>
            <p className="panel-lit px-[2cqmin] py-[1cqmin] text-round-line">
              <WinnerLine view={view} reveal={reveal} />
            </p>
            <WrongAnswers
              view={view}
              accepted={reveal.accepted}
              className="justify-start text-round-label"
            />
            <Confusions reveal={reveal} className="text-round-label" />
          </div>
        </section>
      ) : (
        <div className="panel my-auto flex min-h-0 w-full flex-col items-center justify-center gap-[2.5cqmin] rounded-[2cqmin] p-[3cqmin] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none">
          <Equalizer active={view.phase === 'playing'} className="h-[28cqh] w-[70cqw]" />
          <p
            className={cn(
              'text-center font-display text-[7cqmin] uppercase wide-wall:text-[11cqmin]',
              view.phase === 'playing' && 'text-gold',
            )}
          >
            {spectatorStageText(view)}
          </p>
          {sound.snippet === 'failed' && view.phase !== 'answering' && (
            <p role="status" className="text-round-line text-team-red-soft">
              {SNIPPET_FAILED}
            </p>
          )}
          <StageMeter stage={view.stage} className="w-[70cqw] text-round-badge" />
          <WrongAnswers view={view} className="text-round-label" />
          <p className="text-round-note text-muted-foreground">{whatCounts(view.answers)}</p>
        </div>
      )}
      <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-[3cqmin] text-round-label">
        <p className="font-semibold">Punkte dieser Runde: {pointsText(view.roundPoints)}</p>
        {reveal && <DeezerSource reveal={reveal} />}
      </div>
    </div>
  )
}

function spectatorStageText(view: MusicQuizView) {
  switch (view.phase) {
    case 'loading':
      return view.firstSong ? 'Gleich geht es los' : 'Gleich kommt der Ausschnitt'
    case 'playing':
      return 'Wer erkennt das Lied?'
    case 'answering':
      return `${view.answering} antwortet …`
    default:
      return ''
  }
}

// The click that switches the show sounds on also switches on the snippets.
function useUnlockOnAnyClick(locked: boolean, unlock: () => void) {
  useEffect(() => {
    if (!locked) {
      return
    }
    document.addEventListener('click', unlock)
    return () => document.removeEventListener('click', unlock)
  }, [locked, unlock])
}
