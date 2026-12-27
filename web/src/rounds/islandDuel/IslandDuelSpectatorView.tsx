import type { IslandDuelView, IslandTeam } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { BOARD_RATIO } from './board'
import { IslandBoard } from './IslandBoard'
import { TEAM_NAMES, housesOf, newsText, pointsText, roundText } from './islandText'
import { Dice, Stock } from './Stock'

const BOARD_SIZE = { width: `min(56cqw, calc((100cqh - 11cqmin) * ${BOARD_RATIO}))` }

/** The TV shows the whole island and beside it what each team has. */
export function IslandDuelSpectatorView({ content }: SpectatorViewProps) {
  const view = content as IslandDuelView
  const [red, blue] = view.teams
  return (
    <div className="relative flex h-full w-full flex-col items-center gap-[1cqmin] overflow-hidden p-[1cqmin]">
      <div className="flex min-h-[7cqmin] items-center gap-[2cqmin]">
        <span className="text-round-caption text-muted-foreground">{roundText(view)}</span>
        {view.dice && <Dice dice={view.dice} className="size-[6cqmin]" />}
        <h2 aria-live="polite" className="font-display text-round-answer text-gold">
          {newsText(view)}
        </h2>
      </div>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-[1.5cqmin]">
        <TeamPanel view={view} team={red} />
        <div className="shrink-0" style={BOARD_SIZE}>
          <IslandBoard island={view} />
        </div>
        <TeamPanel view={view} team={blue} />
      </div>
    </div>
  )
}

function TeamPanel({ view, team }: { view: IslandDuelView; team: IslandTeam }) {
  const { villages, castles } = housesOf(view, team.team)
  return (
    <section
      aria-label={`Team ${TEAM_NAMES[team.team]}`}
      className={cn(
        'panel flex min-w-0 flex-1 flex-col items-center gap-[1.6cqmin] border-t-6 border-(--team) p-[1.2cqmin] text-center',
        TEAM_COLOURS[team.team].team,
      )}
    >
      <p className={cn('font-display text-round-answer', TEAM_COLOURS[team.team].name)}>
        {team.points}
        <span className="text-round-caption text-muted-foreground"> / {view.target}</span>
      </p>
      <p className="text-round-caption text-muted-foreground">Siegpunkte</p>
      {view.roundPoints ? (
        <p className="text-round-line">
          Dörfer {villages}
          <br />
          Burgen {castles}
        </p>
      ) : (
        <Stock large stock={team.stock} harvest={team.harvest} label="Vorrat" />
      )}
      <p className={cn('text-round-caption', team.longRoad && 'text-gold')}>
        Straße {team.longestRoad}
        {team.longRoad && ' (+2)'}
      </p>
      {view.roundPoints ? (
        <p className="font-display text-round-line text-gold">
          +{pointsText(view.roundPoints[team.team] ?? 0)}
        </p>
      ) : (
        team.builder && (
          <p className="text-round-caption wrap-anywhere">
            <span className="text-muted-foreground">Baut: </span>
            <span className={cn(team.atTurn && 'text-gold')}>{team.builder}</span>
          </p>
        )
      )}
    </section>
  )
}
