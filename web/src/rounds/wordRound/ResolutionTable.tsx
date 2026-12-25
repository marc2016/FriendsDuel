import type { CSSProperties } from 'react'
import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { pointsOfBothTeams } from '@/rounds/wordRound/teamPoints'
import { WordCell } from '@/rounds/wordRound/WordCell'
import {
  answerSizeFor,
  categorySizeFor,
  letterSizeFor,
  letterSpacingFor,
  likelyAnswersShownFor,
  textSizeFor,
} from '@/rounds/wordRound/textSize'
import { useLatestEffect } from '@/rounds/wordRound/wordRoundEffects'

const HEADER = 'flex items-end font-display leading-tight wrap-anywhere hyphens-auto'

/** A narrow wall leaves out the likely answers, so that the words keep room for their points. */
function columnsFor(players: number) {
  const words = `minmax(0, 1.8fr) repeat(${players}, minmax(0, 1fr))`
  return { '--columns': `${words} minmax(0, 1.6fr)`, '--narrow-columns': words } as CSSProperties
}

export function ResolutionTable({ view }: { view: WordRoundView }) {
  const revealed = useLatestEffect('revealed')
  const scored = useLatestEffect('scored')
  const rowHeader = cn(
    'flex items-center font-display leading-tight wrap-anywhere hyphens-auto text-gold uppercase wide-wall:leading-none',
    letterSpacingFor(view.players.length),
    categorySizeFor(view.players.length),
  )
  return (
    <>
      <div
        key={revealed?.id}
        role="table"
        aria-label="Auflösung"
        className={cn(
          'panel grid grid-cols-(--columns) narrow-wall:grid-cols-(--narrow-columns) min-h-0 w-full flex-1 gap-[0.6cqmin] p-[1cqmin] leading-[1.1]',
          textSizeFor(view.players.length),
          revealed && 'motion-safe:animate-flip-in',
        )}
        style={{
          ...columnsFor(view.players.length),
          gridTemplateRows: `auto repeat(${view.table.length}, minmax(0, 1fr)) auto`,
        }}
      >
        <div role="row" className="contents">
          <span role="columnheader" lang="de" aria-label="Kategorie" className={HEADER}>
            <span
              aria-hidden
              className={cn(
                'grid size-[6cqmin] place-items-center bg-ink font-display text-round-answer leading-none text-gold',
                letterSizeFor(view.table.length),
              )}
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
            className={cn(HEADER, 'text-round-caption text-muted-foreground narrow-wall:hidden')}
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
              <WordCell
                key={nickname}
                row={row}
                nickname={nickname}
                size={answerSizeFor(view.table.length)}
              />
            ))}
            <span
              role="cell"
              lang="de"
              className="flex items-center overflow-hidden text-round-caption leading-tight wrap-anywhere hyphens-auto text-muted-foreground narrow-wall:hidden"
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
          <span role="cell" className="narrow-wall:hidden" />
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
