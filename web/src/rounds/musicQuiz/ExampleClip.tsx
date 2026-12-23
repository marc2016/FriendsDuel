import type { MusicQuizView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { Equalizer } from '@/rounds/musicQuiz/Equalizer'
import { WinnerLine } from '@/rounds/musicQuiz/SongReveal'
import { StageMeter } from '@/rounds/musicQuiz/StageMeter'
import { WrongAnswers } from '@/rounds/musicQuiz/WrongAnswers'
import { pointsText } from '@/rounds/musicQuiz/texts'

const PLAYING: MusicQuizView = {
  phase: 'playing',
  roundId: 'beispiel',
  songNumber: 1,
  songCount: 5,
  stage: 1,
  points: 40,
  firstSong: true,
  snippetUrl: null,
  snippetSeconds: 2,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongAnswers: [],
  roundPoints: { RED: 0, BLUE: 0 },
  answers: 'TITLE',
  sound: 'MAIN_SCREEN',
  notice: null,
  reveal: null,
}

const WRONG: MusicQuizView = {
  ...PLAYING,
  stage: 2,
  points: 30,
  lockedOut: ['Ben'],
  wrongAnswers: [{ player: 'Ben', team: 'RED', text: 'Help!', stage: 1, points: 40 }],
}

const ANSWERING: MusicQuizView = {
  ...WRONG,
  phase: 'answering',
  answering: 'Carla',
  answeringTeam: 'BLUE',
}

const REVEALING: MusicQuizView = {
  ...WRONG,
  phase: 'revealing',
  roundPoints: { RED: 0, BLUE: 30 },
  reveal: {
    title: 'Yellow Submarine',
    artist: 'The Beatles',
    year: 1966,
    coverUrl: '',
    previewUrl: '',
    deezerLink: '',
    confusions: [],
    winner: 'Carla',
    winnerTeam: 'BLUE',
    points: 30,
    accepted: null,
  },
}

// The real view loads and plays the song; the example shows the same parts without any sound.
function ExampleFrame({ view }: { view: MusicQuizView }) {
  return (
    <div className="flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2.5cqmin]">
      <p className="show-number font-display text-round-tile text-gold">
        Stufe {view.stage} · {view.points} Punkte
      </p>
      <div className="panel m-auto flex w-[80cqw] flex-col items-center gap-[2.5cqmin] rounded-[2cqmin] p-[3cqmin]">
        {view.reveal ? (
          <>
            <h2 className="font-display text-[8cqmin] leading-[1.05] text-gold">
              {view.reveal.title}
            </h2>
            <p className="text-round-answer font-semibold">{view.reveal.artist}</p>
            <p className="panel-lit px-[2cqmin] py-[1cqmin] text-round-line">
              <WinnerLine view={view} reveal={view.reveal} />
            </p>
          </>
        ) : (
          <>
            <Equalizer active={view.phase === 'playing'} className="h-[28cqh] w-[70cqw]" />
            <p
              className={cn(
                'text-center font-display text-[7cqmin] uppercase',
                view.phase === 'playing' && 'text-gold',
              )}
            >
              {view.phase === 'playing' ? 'Wer erkennt das Lied?' : `${view.answering} antwortet …`}
            </p>
            <StageMeter stage={view.stage} className="w-[70cqw] text-round-badge" />
          </>
        )}
        <WrongAnswers view={view} className="text-round-label" />
      </div>
      <p className="text-round-label font-semibold">
        Punkte dieser Runde: {pointsText(view.roundPoints)}
      </p>
    </div>
  )
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[PLAYING, WRONG, ANSWERING, REVEALING].map((view) => (
        <ExampleFrame key={`${view.phase}-${view.stage}`} view={view} />
      ))}
    />
  )
}
