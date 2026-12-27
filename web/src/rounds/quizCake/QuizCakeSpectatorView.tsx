import type { ReactNode } from 'react'
import { WallCaption, WallDone, WallQuestion } from '@/components/stage/WallTexts'
import type { QuizCakeView, Team } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { AnswerOptions } from '@/rounds/quizCake/AnswerOptions'
import { Cake, PieceColour } from '@/rounds/quizCake/Cake'
import { progress, resultLine, stakeLine, TEAM_NAMES } from '@/rounds/quizCake/quizCakeText'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

// Longer answers get smaller letters on the broad wall, so that each keeps to one line.
const LONG_ANSWER = 18

const SMALL = 'text-[2.8cqmin] wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]'
const LARGE =
  'text-[5cqmin] wide-wall:text-[max(1.25rem,var(--studio-pixel)*9.6)] leading-tight font-display'

export function QuizCakeSpectatorView({ content }: SpectatorViewProps) {
  const view = content as QuizCakeView
  if (view.phase === 'voting') {
    return <Vote view={view} />
  }
  const { reveal } = view
  const asked = view.topic !== null
  return (
    <Wall>
      <WallCaption>
        {[progress(view), asked ? stakeLine(view) : undefined].filter(Boolean).join(' · ')}
      </WallCaption>
      {asked && (
        <WallQuestion size={reveal ? 'line' : 'heading'} className="text-[4.2cqmin]">
          {view.question}
        </WallQuestion>
      )}
      <div className="grid min-h-0 flex-1 grid-cols-[22cqw_minmax(0,1fr)_22cqw] wide-wall:grid-cols-[17cqw_minmax(0,1fr)_17cqw] items-center gap-[2cqw]">
        <TeamCake view={view} team="RED" />
        <div className="flex min-w-0 flex-col justify-center gap-[2cqmin] wide-wall:gap-[1.5cqmin]">
          {view.phase === 'choosing' && (
            <p className={cn(LARGE, 'text-center')}>
              <strong className={cn('font-normal', TEAM_COLOURS[view.teamAtTurn!].name)}>
                {view.chooser}
              </strong>{' '}
              wählt ein Thema für Team {TEAM_NAMES[view.teamAtTurn!]}
            </p>
          )}
          {asked && (
            <>
              <AnswerOptions
                view={view}
                className={cn(
                  'text-[3.4cqmin] wide-wall:grid-cols-2',
                  view.options.some((option) => option.length > LONG_ANSWER)
                    ? 'wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]'
                    : 'wide-wall:text-[max(1rem,var(--studio-pixel)*8)]',
                )}
              />
              {reveal ? (
                <p role="status" className={cn(LARGE, 'text-center text-gold')}>
                  {resultLine(view)}
                </p>
              ) : (
                <WallDone done={view.finished.length} players={view.players.length} />
              )}
            </>
          )}
        </div>
        <TeamCake view={view} team="BLUE" />
      </div>
      {/* The result names the topic, and long answers need the room then. */}
      {!reveal && (
        <ul
          aria-label="Themen"
          className={cn(
            'flex shrink-0 flex-wrap justify-center gap-x-[1.2em] leading-tight',
            SMALL,
          )}
        >
          {view.topics.map((name, piece) => (
            <li
              key={name}
              className={cn('flex items-center gap-[0.4em]', piece === view.topic && 'text-gold')}
            >
              <PieceColour piece={piece} />
              {name}
            </li>
          ))}
        </ul>
      )}
    </Wall>
  )
}

function Wall({ children }: { children: ReactNode }) {
  return (
    <div
      data-testid="quiz-cake"
      className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin] wide-wall:gap-[1.5cqmin] wide-wall:px-[2cqmin] wide-wall:py-[1cqmin]"
    >
      {children}
    </div>
  )
}

function TeamCake({ view, team }: { view: QuizCakeView; team: Team }) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-[1cqmin]">
      <Cake view={view} team={team} className="aspect-square w-full max-w-[52cqmin]" />
      <figcaption className={cn(SMALL, 'text-center leading-tight')}>
        <span className={TEAM_COLOURS[team].name}>Team {TEAM_NAMES[team]}</span>
        <span className="block">
          {view.roundPoints[team] ?? 0} Punkte
          {view.reveal && ` (+${view.reveal.points[team] ?? 0})`}
        </span>
      </figcaption>
    </figure>
  )
}

function Vote({ view }: { view: QuizCakeView }) {
  return (
    <Wall>
      <WallCaption>Welche Themen kommen in die Torte?</WallCaption>
      <ul
        aria-label="Themen zur Wahl"
        className="grid min-h-0 flex-1 grid-cols-3 content-center gap-[1cqmin] text-[2.8cqmin] wide-wall:grid-cols-5 wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]"
      >
        {view.vote!.topics.map(({ name, wishes }) => (
          <li
            key={name}
            className={cn(
              'flex items-center justify-between gap-[0.3em] px-[0.5em] py-[0.3em] leading-tight',
              wishes > 0 ? 'panel-lit' : 'panel-quiet',
            )}
          >
            <span className="min-w-0 wrap-break-word">{name}</span>
            {wishes > 0 && (
              <span className="shrink-0 text-gold" aria-label={`${wishes} Stimmen`}>
                ♥{wishes}
              </span>
            )}
          </li>
        ))}
      </ul>
      <WallDone done={view.finished.length} players={view.players.length} />
    </Wall>
  )
}
