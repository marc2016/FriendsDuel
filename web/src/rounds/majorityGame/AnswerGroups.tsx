import type { MajorityGameReveal } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

type AnswerGroupsProps = {
  reveal: MajorityGameReveal
  ownAnswer: string | null
}

export function AnswerGroups({ reveal, ownAnswer }: AnswerGroupsProps) {
  return (
    <>
      <ol aria-label="Antwortgruppen" className="flex flex-col gap-[0.5em]">
        {reveal.groups.map((group) => {
          const own = group.members.some((member) => member.typed === ownAnswer)
          return (
            <li
              key={group.number}
              className={cn(
                'flex flex-col gap-[0.25em] rounded-lg px-[0.75em] py-[0.5em]',
                group.majority ? 'panel-lit' : 'panel-quiet',
                own && 'ring-2 ring-gold',
              )}
            >
              <div className="flex flex-wrap items-baseline gap-x-[0.75em]">
                <h3 className="font-display text-[1.125em] tracking-wide wrap-anywhere uppercase">
                  {group.name}
                </h3>
                <span className="font-semibold">{group.members.length} Spieler</span>
                {group.majority && <span className="font-extrabold">Mehrheit</span>}
                {own && <span className="font-extrabold">Deine Gruppe</span>}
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
      <p className="font-semibold">Punkte dieser Frage: {pointsOfBothTeams(reveal.points)}</p>
    </>
  )
}
