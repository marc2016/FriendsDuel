import { Problem } from '@/components/Problem'
import type { MajorityGameReveal } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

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
      <ol aria-label="Antwortgruppen" className="grid gap-[0.5em] md:grid-cols-2">
        {reveal.groups.map((group) => {
          const own = group.members.some((member) => member.typed === ownAnswer)
          const selected = onTap !== undefined && group.number === reveal.selectedGroup
          return (
            <li
              key={group.number}
              className={cn(
                'relative flex flex-col gap-[0.25em] rounded-lg px-[0.75em] py-[0.5em]',
                group.majority ? 'panel-lit' : 'panel-quiet',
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
                <span className="font-semibold">{group.members.length} Spieler</span>
                {group.majority && <span className="font-extrabold">Mehrheit</span>}
                {own && <span className="font-extrabold">Deine Gruppe</span>}
                {selected && <span className="font-extrabold">Ausgewählt</span>}
              </div>
              <ul className="text-[0.875em]">
                {group.members.map((member) => (
                  <li key={member.nickname} className="wrap-anywhere">
                    {member.nickname} ({TEAM_NAMES[member.team]}): {member.typed}
                  </li>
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
