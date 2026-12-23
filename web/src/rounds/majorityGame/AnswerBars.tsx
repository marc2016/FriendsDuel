import type { CSSProperties } from 'react'
import type { MajorityGameGroup, MajorityGameReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/majorityGame/majorityEffects'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

const GROUPS_IN_ONE_COLUMN = 5
// On the broad wall the letters are larger and the lines fewer.
const GROUPS_IN_ONE_COLUMN_OF_THE_BROAD_WALL = 3

const gridOf = (groups: number, inOneColumn: number) => {
  const columns = groups > inOneColumn ? 2 : 1
  return { columns, rows: Math.ceil(groups / columns) }
}

export function AnswerBars({ reveal }: { reveal: MajorityGameReveal }) {
  const revealed = useLatestEffect('revealed')
  const largest = Math.max(...reveal.groups.map((group) => group.members.length))
  const tall = gridOf(reveal.groups.length, GROUPS_IN_ONE_COLUMN)
  const broad = gridOf(reveal.groups.length, GROUPS_IN_ONE_COLUMN_OF_THE_BROAD_WALL)
  return (
    <>
      <ol
        aria-label="Antwortgruppen"
        className="grid min-h-0 flex-1 grid-flow-col grid-cols-[repeat(var(--columns),minmax(0,1fr))] grid-rows-[repeat(var(--rows),minmax(0,11cqmin))] content-start gap-[1.4cqmin] wide-wall:grid-cols-[repeat(var(--broad-columns),minmax(0,1fr))] wide-wall:grid-rows-[repeat(var(--broad-rows),minmax(0,17cqmin))] wide-wall:content-center"
        style={
          {
            '--columns': tall.columns,
            '--rows': tall.rows,
            '--broad-columns': broad.columns,
            '--broad-rows': broad.rows,
          } as CSSProperties
        }
      >
        {reveal.groups.map((group) => {
          const popping = revealed !== undefined && group.majority
          return (
            <AnswerBar
              key={popping ? `${group.number}-${revealed.id}` : group.number}
              group={group}
              share={group.members.length / largest}
              popping={popping}
            />
          )
        })}
      </ol>
      <p className="shrink-0 text-center text-[2.8cqmin] font-semibold wide-wall:text-[max(1rem,var(--studio-pixel)*9.6)] wide-wall:leading-none wide-wall:text-gold">
        Punkte dieser Frage: {pointsOfBothTeams(reveal.points)}
      </p>
    </>
  )
}

type AnswerBarProps = { group: MajorityGameGroup; share: number; popping: boolean }

function AnswerBar({ group, share, popping }: AnswerBarProps) {
  return (
    <li
      className={cn(
        'flex min-h-0 flex-col gap-[0.8cqmin] overflow-hidden rounded-[1.6cqmin] px-[2cqmin] py-[0.8cqmin]',
        group.majority ? 'panel-lit' : 'panel-quiet',
        popping && 'motion-safe:animate-pop',
      )}
    >
      <div className="flex min-w-0 items-baseline gap-[2cqmin]">
        <h3 className="truncate font-display text-[4cqmin] tracking-wide uppercase wide-wall:text-[max(1rem,var(--studio-pixel)*8)]">
          {group.name}
        </h3>
        <span className="shrink-0 text-[2.6cqmin] font-semibold wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]">
          {group.members.length} Spieler
        </span>
        {group.majority && (
          <span className="shrink-0 text-[2.6cqmin] font-extrabold text-gold wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]">
            Mehrheit
          </span>
        )}
        <ul className="flex min-w-0 flex-wrap gap-x-[1.4cqmin] text-[2.6cqmin] font-semibold wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]">
          {group.members.map(({ nickname, team }) => (
            <li key={nickname} data-team={team} className={TEAM_COLOURS[team].name}>
              {nickname}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="h-[1.4cqmin] shrink-0 rounded-full bg-foreground/15">
        <div
          data-testid="bar"
          className={cn('h-full rounded-full', group.majority ? 'bg-gold' : 'bg-foreground/60')}
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </li>
  )
}
