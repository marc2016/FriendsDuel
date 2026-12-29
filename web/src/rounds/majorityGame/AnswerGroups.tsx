import { Problem } from '@/components/Problem'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import { TEAM_COLOURS } from '@/lib/teamColours'
import type { MajorityGameMember, MajorityGameReveal } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

/** The player stands on the own answer; an own way to type it stands below. */
function Member({
  member: { nickname, team, typed },
  group,
}: {
  member: MajorityGameMember
  group: string
}) {
  const asTheGroup = typed.toLowerCase() === group.toLowerCase()
  const player = useRoomPlayer(nickname)
  return (
    <li data-team={team} className="flex max-w-28 min-w-12 flex-col items-center text-center">
      {player && (
        <span
          aria-hidden="true"
          className="group-figure block h-12 md:h-13 [&>svg]:h-full [&>svg]:w-auto"
        >
          <AvatarFigure avatar={player.avatar} team={team} name={nickname} />
        </span>
      )}
      <span className={cn('leading-tight font-semibold wrap-anywhere', TEAM_COLOURS[team].name)}>
        {nickname}
        <span className="sr-only"> ({TEAM_NAMES[team]}):</span>
      </span>{' '}
      <span className={cn('leading-tight wrap-anywhere', asTheGroup && 'sr-only')}>{typed}</span>
    </li>
  )
}

type AnswerGroupsProps = {
  reveal: MajorityGameReveal
  ownAnswer: string | null
  onTap?: (group: number) => void
  problem?: string
}

export function AnswerGroups({ reveal, ownAnswer, onTap, problem }: AnswerGroupsProps) {
  return (
    <>
      {onTap && reveal.selectedGroup !== null && (
        <p className="text-center">Tippe die Gruppe an, die dazugehört.</p>
      )}
      <ol aria-label="Antwortgruppen" className="grid grid-cols-2 gap-[0.5em] md:grid-cols-3">
        {reveal.groups.map((group) => {
          const own = group.members.some((member) => member.typed === ownAnswer)
          const selected = onTap !== undefined && group.number === reveal.selectedGroup
          return (
            <li
              key={group.number}
              data-stage-spot={onTap && `group-${group.number}`}
              className={cn(
                'relative flex flex-col gap-[0.25em] rounded-lg px-[0.75em] py-[0.5em]',
                group.majority ? 'panel-lit' : 'panel-quiet',
                group.members.length > 2 && 'col-span-2',
                own && 'ring-2 ring-gold',
                selected && 'outline-4 outline-offset-2 outline-foreground',
              )}
            >
              <div className="flex flex-wrap items-baseline gap-x-[0.75em]">
                <h3 className="font-display text-[1.125em] tracking-wide wrap-anywhere uppercase">
                  {onTap ? (
                    <button
                      type="button"
                      aria-pressed={selected}
                      className="text-left after:absolute after:inset-0"
                      onClick={() => onTap(group.number)}
                    >
                      {group.name}
                    </button>
                  ) : (
                    group.name
                  )}
                </h3>
                <span className="font-semibold max-md:sr-only">{group.members.length} Spieler</span>
                {group.majority && <span className="font-extrabold">Mehrheit</span>}
                {own && <span className="font-extrabold">Deine Gruppe</span>}
                {selected && <span className="font-extrabold">Ausgewählt</span>}
              </div>
              <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[0.875em]">
                {group.members.map((member) => (
                  <Member key={member.nickname} member={member} group={group.name} />
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
      {problem && <Problem>{problem}</Problem>}
      <p className="text-center text-lg text-gold">
        Punkte dieser Frage: {pointsOfBothTeams(reveal.points)}
      </p>
    </>
  )
}
