import type { CSSProperties } from 'react'
import { WallCaption, WallDone, WallQuestion } from '@/components/stage/WallTexts'
import type { BluffGameView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { Ballot } from '@/rounds/bluffGame/Ballot'
import { stepText } from '@/rounds/bluffGame/BluffGamePhoneView'
import { PlayersDone } from '@/rounds/bluffGame/PlayersDone'
import { TEAM_NAMES } from '@/rounds/bluffGame/teams'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

const MANY_ANSWERS = 6

export function BluffGameSpectatorView({ content }: SpectatorViewProps) {
  const view = content as BluffGameView
  if (view.questionCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[6cqmin]">
        Der Katalog hatte keine Frage für diese Runde.
      </p>
    )
  }
  if (view.phase === 'over') {
    return null
  }
  const { reveal } = view
  const answers = view.ballot.length
  const columns = answers > 10 ? 3 : answers > 4 ? 2 : 1
  const rows = Math.ceil(answers / columns)
  // Cards of the reveal hold three lines; the size shrinks so that even 23 answers fit.
  const cardSize = Math.min(reveal ? 3 : 3.8, 52 / (rows * (reveal ? 4.8 : 2.4)))
  // The broad wall is less high, but has room for another column.
  const broadColumns = answers > (reveal ? 4 : 6) ? 3 : 2
  const broadRows = Math.ceil(answers / broadColumns)
  // In three columns an answer may take two lines.
  const linesOfACard = reveal ? 4.8 : broadColumns === 3 ? 3.7 : 2.4
  const broadCardSize = Math.min(reveal ? 4.6 : 7, 54 / (broadRows * linesOfACard))
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin] wide-wall:gap-[1.5cqmin] wide-wall:px-[3cqmin] wide-wall:py-[1cqmin]">
      <WallCaption>
        Frage {view.questionNumber} von {view.questionCount}
        {view.phase === 'bluffing' && ' · Jetzt bluffen!'}
        {view.phase === 'voting' && ' · Welche ist wahr?'}
        {reveal && ` · ${stepText(reveal.step)}`}
      </WallCaption>
      <WallQuestion
        size={view.phase === 'bluffing' ? 'asked' : answers > MANY_ANSWERS ? 'line' : 'heading'}
        className={view.phase === 'bluffing' ? 'text-[6cqmin]' : 'text-[4.2cqmin]'}
      >
        {view.question}
      </WallQuestion>
      {view.phase === 'bluffing' && (
        <>
          <p className="panel-quiet shrink-0 self-center rounded-[1cqmin] px-[2cqmin] py-[0.5cqmin] text-center text-[3cqmin] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)] wide-wall:leading-none">
            Erfindet eine Antwort, die echt klingt!
          </p>
          <PlayersDone
            view={view}
            className="flex-1 content-center justify-center font-display text-[4cqmin] tracking-wide uppercase wide-wall:sr-only"
          />
          <WallDone done={view.bluffed.length} players={view.players.length} />
        </>
      )}
      {view.phase !== 'bluffing' && (
        <Ballot
          view={view}
          columns={columns}
          popKey={reveal?.step}
          className={cn(
            'min-h-0 flex-1 content-center overflow-hidden text-(length:--card-size) wide-wall:text-(length:--broad-card-size)',
            broadColumns === 3 ? 'wide-wall:grid-cols-3' : 'wide-wall:grid-cols-2',
          )}
          style={
            {
              '--card-size': `${cardSize}cqmin`,
              '--broad-card-size': `${broadCardSize}cqmin`,
            } as CSSProperties
          }
        />
      )}
      {view.phase === 'voting' && (
        <>
          <PlayersDone
            view={view}
            className="shrink-0 justify-center font-display text-[2.6cqmin] tracking-wide uppercase wide-wall:sr-only"
          />
          <WallDone done={view.voted.length} players={view.players.length} />
        </>
      )}
      {reveal?.points && (
        <div className="panel flex shrink-0 items-center justify-center gap-[3cqmin] self-center rounded-[1.4cqmin] px-[3cqmin] py-[0.8cqmin] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none">
          <ul
            aria-label="Punkte der Frage"
            className="flex gap-[3cqmin] font-display text-[4cqmin] motion-safe:animate-pop wide-wall:text-[max(1rem,var(--studio-pixel)*9.6)] wide-wall:leading-none"
          >
            {(['RED', 'BLUE'] as const).map((team) => (
              <li
                key={team}
                data-team={team}
                className={cn('show-number', TEAM_COLOURS[team].name)}
              >
                {TEAM_NAMES[team]} +{reveal.points?.[team] ?? 0}
              </li>
            ))}
          </ul>
          <p className="truncate text-[2.2cqmin] wide-wall:text-[max(0.8125rem,var(--studio-pixel)*5)]">
            Quelle: {reveal.source}
          </p>
        </div>
      )}
    </div>
  )
}
