import type { WhoAmIPlayerView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

export function standing({ status, questionsUsed, questionsLeft, points }: WhoAmIPlayerView) {
  switch (status) {
    case 'GUESSED':
      return `erraten · ${points} Punkte`
    case 'OUT':
      return 'ausgeschieden'
    case 'OPEN':
      return `${questionsUsed} von ${questionsUsed + questionsLeft} Fragen`
  }
}

function shortStanding({ status, questionsUsed, questionsLeft, points }: WhoAmIPlayerView) {
  switch (status) {
    case 'GUESSED':
      return `✓ +${points}`
    case 'OUT':
      return 'raus'
    case 'OPEN':
      return `${questionsUsed}/${questionsUsed + questionsLeft}`
  }
}

// More lines than that do not fit one below the other beside the question.
const MOST_PLAYERS_IN_ONE_COLUMN = 5
const MOST_PLAYERS_BESIDE_THE_QUESTION = 8

export function isCrowd(players: WhoAmIPlayerView[]) {
  return players.length > MOST_PLAYERS_BESIDE_THE_QUESTION
}

/** Everybody with two short lines, below the question instead of beside it. */
function CrowdStandings({ players }: { players: WhoAmIPlayerView[] }) {
  return (
    <ul aria-label="Spieler" className="grid grid-cols-2 gap-1 md:grid-cols-4">
      {players.map((player) => (
        <li
          key={player.nickname}
          data-team={player.team}
          className="panel-quiet flex min-w-0 flex-col rounded-lg px-[0.75em] py-[0.1em] leading-snug"
        >
          <span className="flex min-w-0 items-baseline justify-between gap-2">
            <span className={cn('truncate font-semibold', TEAM_COLOURS[player.team].name)}>
              {player.nickname}
            </span>
            <span aria-hidden="true" className="shrink-0 text-[0.875em] text-muted-foreground">
              {shortStanding(player)}
            </span>
            <span className="sr-only">{standing(player)}</span>
          </span>
          <span data-testid="term" className="font-extrabold wrap-anywhere">
            {player.term ?? '???'}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Standings({ players }: { players: WhoAmIPlayerView[] }) {
  if (isCrowd(players)) return <CrowdStandings players={players} />
  const many = players.length > MOST_PLAYERS_IN_ONE_COLUMN
  return (
    <div className="flex flex-col gap-1">
      <h3
        aria-hidden
        className="hidden text-[0.875em] font-semibold text-muted-foreground md:block"
      >
        Spieler
      </h3>
      <ul
        aria-label="Spieler"
        className={cn(
          'two-columns-on-phones flex flex-col gap-1',
          many && 'md:grid md:grid-cols-2',
        )}
      >
        {players.map((player) => (
          <li
            key={player.nickname}
            data-team={player.team}
            className={cn(
              'panel-quiet grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-2 rounded-lg px-[0.75em] py-[0.25em]',
              many ? 'md:py-0' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]',
            )}
          >
            <span className={cn('font-semibold wrap-anywhere', TEAM_COLOURS[player.team].name)}>
              {player.nickname}
            </span>
            <span data-testid="term" className="font-extrabold wrap-anywhere">
              {player.term ?? '???'}
            </span>
            <span
              className={cn(
                'col-span-2 text-[0.875em] text-muted-foreground',
                !many && 'md:col-span-1',
              )}
            >
              {standing(player)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
