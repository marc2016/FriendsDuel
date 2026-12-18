import type { BluffGameView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { Ballot } from '@/rounds/bluffGame/Ballot'
import { stepText } from '@/rounds/bluffGame/BluffGamePhoneView'
import { PlayersDone } from '@/rounds/bluffGame/PlayersDone'
import { TEAM_NAMES } from '@/rounds/bluffGame/teams'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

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
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-[3cqmin] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Frage {view.questionNumber} von {view.questionCount}
        {view.phase === 'bluffing' && ' · Jetzt bluffen!'}
        {view.phase === 'voting' && ' · Welche ist wahr?'}
        {reveal && ` · ${stepText(reveal.step)}`}
      </p>
      <h2
        className={cn(
          'panel line-clamp-3 shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display leading-[1.15] wrap-anywhere text-foreground',
          view.phase === 'bluffing' ? 'text-[6cqmin]' : 'text-[4.2cqmin]',
        )}
      >
        {view.question}
      </h2>
      {view.phase === 'bluffing' && (
        <>
          <p className="panel-quiet shrink-0 self-center rounded-[1cqmin] px-[2cqmin] py-[0.5cqmin] text-center text-[3cqmin]">
            Erfindet eine Antwort, die echt klingt!
          </p>
          <PlayersDone
            view={view}
            className="flex-1 content-center justify-center font-display text-[4cqmin] tracking-wide uppercase"
          />
        </>
      )}
      {view.phase !== 'bluffing' && (
        <Ballot
          view={view}
          columns={columns}
          popKey={reveal?.step}
          className="min-h-0 flex-1 content-center overflow-hidden"
          style={{ fontSize: `${cardSize}cqmin` }}
        />
      )}
      {view.phase === 'voting' && (
        <PlayersDone
          view={view}
          className="shrink-0 justify-center font-display text-[2.6cqmin] tracking-wide uppercase"
        />
      )}
      {reveal?.points && (
        <div className="panel flex shrink-0 items-center justify-center gap-[3cqmin] self-center rounded-[1.4cqmin] px-[3cqmin] py-[0.8cqmin]">
          <ul
            aria-label="Punkte der Frage"
            className="flex gap-[3cqmin] font-display text-[4cqmin] motion-safe:animate-pop"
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
          <p className="truncate text-[2.2cqmin]">Quelle: {reveal.source}</p>
        </div>
      )}
    </div>
  )
}
