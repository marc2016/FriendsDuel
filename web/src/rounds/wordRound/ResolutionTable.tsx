import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { pointsOfBothTeams } from '@/rounds/wordRound/teamPoints'
import { WordCell } from '@/rounds/wordRound/WordCell'
import { letterSpacingFor, likelyAnswersShownFor, textSizeFor } from '@/rounds/wordRound/textSize'
import { useLatestEffect } from '@/rounds/wordRound/wordRoundEffects'

const HEADER = 'flex items-end font-display leading-tight wrap-anywhere hyphens-auto'

export function ResolutionTable({ view }: { view: WordRoundView }) {
  const revealed = useLatestEffect('revealed')
  const scored = useLatestEffect('scored')
  const rowHeader = cn(
    'flex items-center font-display leading-tight wrap-anywhere hyphens-auto text-gold uppercase',
    letterSpacingFor(view.players.length),
  )
  return (
    <>
      <div
        key={revealed?.id}
        role="table"
        aria-label="Auflösung"
        className={cn(
          'panel grid min-h-0 w-full flex-1 gap-[0.6cqmin] p-[1cqmin] leading-[1.1]',
          textSizeFor(view.players.length),
          revealed && 'motion-safe:animate-flip-in',
        )}
        style={{
          gridTemplateColumns: `minmax(0, 1.8fr) repeat(${view.players.length}, minmax(0, 1fr)) minmax(0, 1.6fr)`,
          gridTemplateRows: `auto repeat(${view.table.length}, minmax(0, 1fr)) auto`,
        }}
      >
        <div role="row" className="contents">
          <span role="columnheader" lang="de" aria-label="Kategorie" className={HEADER}>
            <span
              aria-hidden
              className="grid size-[6cqmin] place-items-center bg-ink font-display text-round-answer leading-none text-gold"
            >
              {view.letter}
            </span>
          </span>
          {view.players.map(({ nickname, team }) => (
            <span
              key={nickname}
              role="columnheader"
              lang="de"
              data-team={team}
              className={cn(HEADER, 'justify-center text-center', TEAM_COLOURS[team].name)}
            >
              {nickname}
            </span>
          ))}
          <span
            role="columnheader"
            lang="de"
            className={cn(HEADER, 'text-round-caption text-muted-foreground')}
          >
            Auch möglich
          </span>
        </div>
        {view.table.map((row) => (
          <div key={row.category} role="row" className="contents">
            <span role="rowheader" lang="de" className={rowHeader}>
              {row.category}
            </span>
            {view.players.map(({ nickname }) => (
              <WordCell key={nickname} row={row} nickname={nickname} />
            ))}
            <span
              role="cell"
              lang="de"
              className="flex items-center overflow-hidden text-round-caption leading-tight wrap-anywhere hyphens-auto text-muted-foreground"
            >
              {likelyAnswersShownFor(view.players.length, row.likely).join(', ')}
            </span>
          </div>
        ))}
        <div role="row" className="contents">
          <span role="rowheader" lang="de" className={rowHeader}>
            Punkte
          </span>
          {view.players.map(({ nickname, points }) => (
            <span
              key={nickname}
              role="cell"
              className="grid place-items-center bg-gold py-[0.4cqmin] font-display font-extrabold text-ink tabular-nums"
            >
              {points} P
            </span>
          ))}
          <span role="cell" />
        </div>
      </div>
      <p
        key={scored?.id}
        className={cn(
          'panel-quiet shrink-0 self-center px-[1.6cqmin] py-[0.4cqmin] text-center text-round-label font-semibold wrap-anywhere',
          scored && 'motion-safe:animate-pop',
        )}
      >
        Punkte im Durchgang: {pointsOfBothTeams(view.turnPoints)}
      </p>
    </>
  )
}
