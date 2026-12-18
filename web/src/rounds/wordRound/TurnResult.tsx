import type { WordRoundView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { pointsOfBothTeams } from '@/rounds/majorityGame/teamNames'

export function TurnResult({ view }: { view: WordRoundView }) {
  return (
    <section className="panel-lit flex flex-col gap-[0.5em] rounded-lg px-[0.75em] py-[0.5em]">
      <h3 className="font-display tracking-[0.15em] text-gold uppercase">Zwischenstand</h3>
      <ul aria-label="Zwischenstand" className="flex flex-col gap-[0.25em]">
        {view.players.map((player) => (
          <li
            key={player.nickname}
            data-team={player.team}
            className="panel-quiet flex items-center justify-between gap-2 rounded-lg py-[0.25em] pl-[0.75em]"
          >
            <span className={cn('font-semibold', TEAM_COLOURS[player.team].name)}>
              {player.nickname}
            </span>{' '}
            <span className="slot-points show-number grid place-items-center self-stretch px-[0.75em]">
              {player.points} P
            </span>
          </li>
        ))}
      </ul>
      <p className="font-semibold">Punkte im Durchgang: {pointsOfBothTeams(view.turnPoints)}</p>
    </section>
  )
}
