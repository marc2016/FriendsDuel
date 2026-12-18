import type { MajorityGameGroup, MajorityGameReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/majorityGame/majorityEffects'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

const GROUPS_IN_ONE_COLUMN = 5

export function AnswerBars({ reveal }: { reveal: MajorityGameReveal }) {
  const revealed = useLatestEffect('revealed')
  const largest = Math.max(...reveal.groups.map((group) => group.members.length))
  const columns = reveal.groups.length > GROUPS_IN_ONE_COLUMN ? 2 : 1
  const rows = Math.ceil(reveal.groups.length / columns)
  return (
    <>
      <ol
        aria-label="Antwortgruppen"
        className="grid min-h-0 flex-1 grid-flow-col content-start gap-[1.4cqmin]"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 11cqmin))`,
        }}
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
      <p className="shrink-0 text-center text-[2.8cqmin] font-semibold">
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
        <h3 className="truncate font-display text-[4cqmin] tracking-wide uppercase">
          {group.name}
        </h3>
        <span className="shrink-0 text-[2.6cqmin] font-semibold">
          {group.members.length} Spieler
        </span>
        {group.majority && (
          <span className="shrink-0 text-[2.6cqmin] font-extrabold text-gold">Mehrheit</span>
        )}
        <ul className="flex min-w-0 flex-wrap gap-x-[1.4cqmin] text-[2.6cqmin] font-semibold">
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
