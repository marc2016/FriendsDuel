import type { Team, TowerDefenseField, TowerDefenseView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { Breakthroughs } from '@/rounds/towerDefense/Breakthroughs'
import { FieldGrid } from '@/rounds/towerDefense/FieldGrid'
import { BarrierIcon, CannonIcon, MonsterIcon } from '@/rounds/towerDefense/MonsterIcon'
import { coloursOf, resultText, TEAM_NAMES } from '@/rounds/towerDefense/teams'
import {
  useLatestBreakthrough,
  useLatestFinalWhistle,
} from '@/rounds/towerDefense/towerDefenseEffects'

const MOST_FIELDS_IN_A_ROW = 3

/**
 * The fields of both teams with the breakthroughs and the explanations between them. On a tall wall
 * these stand below the fields, which then fill it (issue 227), unless the fields of a team need two
 * rows and with them the whole height.
 */
export function TowerDefenseSpectatorView({ content }: SpectatorViewProps) {
  const view = content as TowerDefenseView
  const whistle = useLatestFinalWhistle()
  const below = (['RED', 'BLUE'] as const).every(
    (team) => fieldsOf(view, team).length <= MOST_FIELDS_IN_A_ROW,
  )
  return (
    <div
      className={cn(
        'relative grid h-full w-full grid-cols-[minmax(0,1fr)_minmax(0,0.5fr)_minmax(0,1fr)] gap-[1.6cqmin] p-[2cqmin]',
        below && 'tall-wall:grid-cols-2 tall-wall:grid-rows-[minmax(0,1fr)_auto]',
      )}
    >
      <TeamSide view={view} team="RED" />
      <div
        className={cn(
          'flex min-h-0 flex-col items-stretch gap-[1.6cqmin]',
          below && 'tall-wall:order-last tall-wall:col-span-2 tall-wall:flex-row',
        )}
      >
        <div
          className={cn(
            'panel-lit frame rounded-[1.4cqmin] p-[1.4cqmin] text-center',
            below && 'tall-wall:flex tall-wall:flex-1 tall-wall:flex-col tall-wall:justify-center',
          )}
        >
          <p className="text-round-label tracking-[0.2em] uppercase in-data-[look=animated]:tracking-normal">
            Durchbrüche
          </p>
          <Breakthroughs view={view} className="text-[9cqmin] leading-none" />
          <p className="flex justify-between text-round-label uppercase">
            <span className="text-team-red-soft">Rot</span>
            <span className="text-team-blue-soft">Blau</span>
          </p>
        </div>
        <Legend view={view} below={below} />
      </div>
      <TeamSide view={view} team="BLUE" />
      {view.phase === 'finalWhistle' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p
            key={whistle}
            role="status"
            className="panel-lit frame rounded-[2cqmin] px-[4cqmin] py-[2cqmin] font-display text-[8cqmin] motion-safe:animate-pop"
          >
            {resultText(view)}
          </p>
        </div>
      )}
    </div>
  )
}

function Legend({ view, below }: { view: TowerDefenseView; below: boolean }) {
  const icon = 'size-[5cqmin] shrink-0'
  return (
    <ul
      className={cn(
        'panel flex flex-col gap-[1cqmin] rounded-[1.4cqmin] p-[1.2cqmin] text-round-caption',
        below && 'tall-wall:flex-2 tall-wall:justify-center tall-wall:text-round-detail',
      )}
    >
      <li className="flex items-center gap-[1cqmin]">
        <CannonIcon team="RED" className={icon} />
        <span>
          <b>Kanone</b> · {view.rules.cannon}, trifft {view.rules.cannonRange} Plätze weit
        </span>
      </li>
      <li className="flex items-center gap-[1cqmin]">
        <BarrierIcon className={icon} />
        <span>
          <b>Barriere</b> · {view.rules.barrier}, Monster laufen drumherum
        </span>
      </li>
      <li className="flex items-center gap-[1cqmin]">
        <MonsterIcon colour={view.players[0]?.colour ?? 'pink'} className={icon} />
        <span>
          <b>Monster</b> · {view.rules.monster}, läuft zum Gegner
        </span>
      </li>
    </ul>
  )
}

function fieldsOf(view: TowerDefenseView, team: Team) {
  return view.fields.filter((field) => field.team === team)
}

function TeamSide({ view, team }: { view: TowerDefenseView; team: Team }) {
  const fields = fieldsOf(view, team)
  const colours = coloursOf(view)
  if (fields.length === 0) {
    return (
      <section aria-label={`Team ${TEAM_NAMES[team]}`} className="flex items-center justify-center">
        <p className="text-round-line text-muted-foreground">
          Team {TEAM_NAMES[team]} spielt nicht mit.
        </p>
      </section>
    )
  }
  if (view.fieldMode === 'team') {
    const players = view.players.filter((player) => player.team === team && player.field !== null)
    return (
      <section
        aria-label={`Team ${TEAM_NAMES[team]}`}
        className="flex min-h-0 flex-col gap-[0.8cqmin]"
      >
        <header
          className={cn(
            'flex flex-wrap items-center justify-between gap-x-[1.4cqmin] rounded-[0.8cqmin] px-[1.2cqmin] py-[0.4cqmin]',
            TEAM_COLOURS[team].glass,
          )}
        >
          <span className="font-display text-round-badge uppercase">Team {TEAM_NAMES[team]}</span>
          <span className="flex flex-wrap gap-x-[1cqmin] text-round-caption uppercase">
            {players.map((player) => (
              <span key={player.nickname} className="flex items-center gap-[0.4cqmin]">
                <MonsterIcon colour={player.colour} className="size-[3cqmin]" />
                {player.nickname}
              </span>
            ))}
          </span>
        </header>
        <FieldBox field={fields[0]} colours={colours} view={view} fitted />
      </section>
    )
  }
  const perRow =
    fields.length <= MOST_FIELDS_IN_A_ROW ? fields.length : Math.ceil(fields.length / 2)
  return (
    <section
      aria-label={`Team ${TEAM_NAMES[team]}`}
      className="grid min-h-0 gap-[1cqmin]"
      style={{
        gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${Math.ceil(fields.length / perRow)}, minmax(0, 1fr))`,
      }}
    >
      {fields.map((field) => {
        const owner = view.players.find((player) => player.nickname === field.player)
        return (
          <div key={field.id} className="flex min-h-0 min-w-0 flex-col gap-[0.4cqmin]">
            <p
              className={cn(
                'flex items-center gap-[0.4cqmin] rounded-[0.6cqmin] px-[0.6cqmin] font-display text-round-caption uppercase',
                TEAM_COLOURS[team].glass,
              )}
            >
              {owner && <MonsterIcon colour={owner.colour} className="size-[2.6cqmin] shrink-0" />}
              <span className="truncate">{field.owner}</span>
            </p>
            <FieldBox field={field} colours={colours} view={view} />
          </div>
        )
      })}
    </section>
  )
}

function FieldBox({
  field,
  colours,
  view,
  fitted = false,
}: {
  field: TowerDefenseField
  colours: Record<string, string>
  view: TowerDefenseView
  fitted?: boolean
}) {
  const flash = useLatestBreakthrough(field.id)
  return (
    <div className={cn('flex min-h-0 flex-col gap-[0.4cqmin]', fitted ? 'max-h-full' : 'flex-1')}>
      <div
        className={cn(
          'flex min-h-0 items-center justify-center [container-type:size]',
          fitted ? 'w-full' : 'flex-1',
        )}
        style={fitted ? { aspectRatio: `${field.width} / ${field.rows}` } : undefined}
      >
        <FieldGrid
          field={field}
          colours={colours}
          monsterHealth={view.rules.monsterHealth}
          size="small"
          flash={flash}
          className={cn('rounded-[0.6cqmin] p-[0.3cqmin]', TEAM_COLOURS[field.team].glass)}
          style={{
            width: `min(100cqw, calc(100cqh * ${field.width} / ${field.rows}))`,
            aspectRatio: `${field.width} / ${field.rows}`,
          }}
        />
      </div>
      <p
        className={cn(
          'flex flex-wrap items-baseline justify-between gap-x-[1cqmin]',
          fitted ? 'text-round-line' : 'text-round-caption',
        )}
      >
        <span>
          <span className="show-number">{field.coins}</span>{' '}
          {field.player === null ? 'Teamkasse' : 'Münzen'}
        </span>
        <span>{field.letThrough} durch</span>
      </p>
    </div>
  )
}
